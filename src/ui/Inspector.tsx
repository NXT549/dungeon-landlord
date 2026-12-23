/** The file on whatever has been pressed: a building, somebody, or a bit of ground. */
import type { ComponentChildren } from 'preact';
import { setUi, ui } from '../app/store';
import { B, BUILDABLE, BUILDINGS, CHARTERS, GOODS, SEASONS, TERRAINS, type BuildingId } from '../data';
import { settlerArt } from '../render/art/cast';
import { Good } from '../render/art/goods';
import {
  afford, allowed, canBuyDeed, canImprove, canMend, comfort, crewOf, dayOf, deedPrice, entries, feeling, fits, jobOf, living, lower, num, output, places, plural,
  priceToBuild, priceToImprove, priceToMend, rate, recipeOf, salvage, seasonOf, snag, spirits, steps, upkeepOf, wanted, yearOf, dateOf,
  type Building, type Line, type Result, type Settler, type Sim,
} from '../sim';
import { Bust, Clears, Cost, Meter, Stepper } from './bits';
import { act, pick } from './control';
import { Icon } from './Icon';
import { Plot, bandOf } from './pages/Build';
import { doing } from './pages/People';
import { a, bundle, marks, prospect, status, tenth } from './say';
import { Sum, Tip } from './Tip';

const close = (): void => setUi({ picked: null });

function File({ title, under, band, children }: { title: string; under: ComponentChildren; band: string; children: ComponentChildren }) {
  return (
    <section class="file" style={{ '--c': band }} aria-label={title}>
      <header class="file-head">
        <div>
          <h2>{title}</h2>
          <small>{under}</small>
        </div>
        <button type="button" class="round" onClick={close} aria-label="Close" title="Close (Esc)">
          <Icon name="close" size={16} />
        </button>
      </header>
      <div class="file-body">{children}</div>
    </section>
  );
}

/** A button that costs something, and the reason if it can't be pressed. */
function Pay({ label, can, sim, price, go, note }: { label: string; can: Result; sim: Sim; price: Parameters<typeof Cost>[0]['price']; go: () => void; note?: string }) {
  return (
    <div class="pay">
      <button type="button" class={`ticket ${can.ok ? 'can' : ''}`} onClick={go}>
        <Cost sim={sim} price={price} />
        <b>{label}</b>
      </button>
      <small class={can.ok ? '' : 'wont'}>{can.ok ? note : can.why}</small>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// A building
// ---------------------------------------------------------------------------------------------

/** Three pennants, one for each level. */
const Level = ({ n }: { n: number }) => (
  <span class="levels" title={`Level ${n} of ${B.LEVELS}`}>
    {[1, 2, 3].map((i) => (
      <i key={i} class={i <= n ? 'on' : ''}>
        <Icon name="flag" size={14} />
      </i>
    ))}
    <span class="sr">
      Level {n} of {B.LEVELS}
    </span>
  </span>
);

const People = ({ list, none }: { list: readonly Settler[]; none: string }) =>
  list.length === 0 ? (
    <p class="soft">{none}</p>
  ) : (
    <ul class="heads">
      {list.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => pick({ k: 'settler', id: p.id })} title={`${p.name}. ${spirits(p.mood)}.`}>
            <Bust art={settlerArt(p.look)} size={40} />
            <span>{p.name.split(' ')[0]}</span>
          </button>
        </li>
      ))}
    </ul>
  );

/** What it makes, how fast and why. */
function Making({ sim, b }: { sim: Sim; b: Building }) {
  const def = BUILDINGS[b.what];
  const r = recipeOf(sim, b);
  if (!r) return null;
  const [good, n] = entries(output(sim, b))[0] ?? [entries(r.makes)[0]![0], 0];
  const name = lower(GOODS[good].name);
  return (
    <>
      <h3>Work</h3>
      {def.pick && (
        <div class="seg" role="group" aria-label="What to make">
          {def.recipes!.map((x, i) => (
            <button key={x.name} type="button" class={b.recipe === i ? 'on' : ''} aria-pressed={b.recipe === i} onClick={() => act({ t: 'recipe', id: b.id, recipe: i })}>
              <Good id={entries(x.makes)[0]![0]} size={20} /> {x.name}
            </button>
          ))}
        </div>
      )}
      <div class="figures">
        <Tip
          class="stat"
          tip={() => {
            const lines: Line[] = [];
            const pace = rate(sim, b, lines);
            const [light, each] = [B.DAYLIGHT[seasonOf(sim.s.tick)], entries(r.makes)[0]![1]];
            return (
              <Sum
                title={`${tenth(n)} ${name} a day`}
                lines={lines}
                total={`${tenth(pace)} hours’ work an hour`}
                note={`Times ${light} hours of daylight. ${r.uses ? `${bundle(r.uses)} into ` : ''}${num(each)} ${name} takes ${r.hours} hours’ work.`}
              />
            );
          }}
        >
          <Good id={good} size={30} />
          <span>
            <b>{tenth(n)}</b>
            <small>a day, at this rate</small>
          </span>
        </Tip>
        <Tip class="stat" tip="Batches finished since midnight, and all of yesterday’s.">
          <span>
            <b>
              {num(b.today)}
              <i> / {num(b.yesterday)}</i>
            </b>
            <small>made today, yesterday</small>
          </span>
        </Tip>
        <Clears big sim={sim} it={b} />
      </div>
      <p class="batch">
        <span>
          {r.uses ? `${bundle(r.uses)} into ` : ''}
          {bundle(r.makes)}
        </span>
        <Meter value={b.batch ?? 0} max={r.hours} label="The batch on the bench" />
      </p>
    </>
  );
}

const DEMOLISH: Partial<Record<BuildingId, string>> = { cottage: 'Whoever lives there will need somewhere else to.', townhouse: 'Whoever lives there will need somewhere else to.' };

function BuildingFile({ sim, b }: { sim: Sim; b: Building }) {
  const def = BUILDINGS[b.what];
  const { text, ok } = status(sim, b);
  const k = snag(sim, b);
  const crew = crewOf(sim, b.id);
  const helpers = sim.s.settlers.filter((p) => p.site === b.id);
  const back = salvage(b);
  return (
    <File title={def.name} band={bandOf(def.group)} under={text}>
      <div class="file-top">
        <Plot what={b.what} on={sim.s.land[b.at]!.t} level={b.level} stage={b.todo > jobOf(b) * 0.66 ? 0 : b.todo > jobOf(b) * 0.33 ? 1 : 2} variant={b.id} busy={b.todo > 0 && b.level > 0} hurt={b.hurt} />
        <div>
          {def.improves && b.level > 0 && <Level n={b.level} />}
          <p>{def.text}</p>
          {!ok && <p class="wont">{text}.</p>}
        </div>
      </div>

      {b.todo > 0 && (
        <div class="site">
          <h3>{b.hurt ? 'Repairs' : b.level > 0 ? 'Improvements' : 'Building'}</h3>
          <Meter value={jobOf(b) - b.todo} max={jobOf(b)} label="How far along it is" />
          <Tip tip={`One crew comes with the price and works in daylight. Settlers with nothing else to do lend a hand, up to ${B.HELPERS} at each site.`}>
            About {plural(Math.max(1, Math.ceil(b.todo / (1 + helpers.length))), 'day')} to go, with {helpers.length === 0 ? 'nobody' : plural(helpers.length, 'settler')} helping
          </Tip>
        </div>
      )}

      {b.level > 0 && !b.hurt && <Making sim={sim} b={b} />}

      {places(b) > 0 && (
        <>
          <h3>Hands</h3>
          <div class="hands">
            <Stepper label="Hands wanted" value={wanted(b)} min={0} max={places(b)} show={`${wanted(b)} wanted`} set={(n) => act({ t: 'hands', id: b.id, want: n })} />
            <Tip plain tip="Fills its places before anywhere else does, when there aren’t enough hands to go round.">
              <button type="button" class={`chip ${b.first ? 'on' : ''}`} aria-pressed={b.first} onClick={() => act({ t: 'first', id: b.id, on: !b.first })}>
                <Icon name="flag" size={13} /> First pick
              </button>
            </Tip>
            <small class="soft">There’s room for {places(b)}</small>
          </div>
          <People list={crew} none={wanted(b) === 0 ? 'Closed, at your request.' : 'Nobody yet. Somebody will come when there’s somebody spare.'} />
        </>
      )}

      {def.beds && b.level > 0 && !b.hurt && (
        <>
          <h3>Residents</h3>
          <Tip
            class="line"
            tip={() => {
              const lines: Line[] = [];
              const n = comfort(sim, b.what, b.at, lines);
              return <Sum title="Comfort" lines={lines} total={`${Math.round(n)} out of 100`} note="People are happier in better homes, and move to one when a bed comes free." />;
            }}
          >
            {Math.round(comfort(sim, b.what, b.at))}% comfortable
          </Tip>
          <People list={living(sim, b.id)} none="Empty. New settlers will find it." />
        </>
      )}

      {def.store && b.level > 0 && (
        <p>
          Your stores hold {num(sim.plan.room)} of each good between them. {num(sim.s.buildings.filter((x) => BUILDINGS[x.what].recipes && steps(x.at, b.at) <= 2).length)} workplaces are within two hexes of this one.
        </p>
      )}
      {def.reach && b.level > 0 && (
        <p>
          {plural(sim.s.buildings.filter((x) => BUILDINGS[x.what].beds && x.level > 0 && steps(x.at, b.at) <= def.reach!).length, 'home')} within {plural(def.reach, 'hex', 'hexes')} of it.
        </p>
      )}

      <h3>Upkeep and improvements</h3>
      <p>
        <Tip tip={`${def.upkeep} a day for a plain one, and more for each improvement.`}>{marks(b.level === 0 ? def.upkeep : upkeepOf(b))} a day</Tip>
        {b.level === 0 ? ' once it’s open' : ''}, whether or not anybody turns up.
      </p>
      {b.hurt && <Pay label="Mend it" sim={sim} can={canMend(sim, b)} price={priceToMend(b.what)} go={() => act({ t: 'mend', id: b.id })} note={`It’s shut until then. ${plural(Math.ceil(def.crew * B.REPAIR), 'day')} for one crew.`} />}
      {def.improves && b.level > 0 && b.level < B.LEVELS && !b.hurt && (
        <Pay
          label="Improve it"
          sim={sim}
          can={canImprove(sim, b)}
          price={priceToImprove(b.what)}
          go={() => act({ t: 'improve', id: b.id })}
          note={def.recipes ? `${Math.round(B.IMPROVE * 100)}% more an hour, and room for one more hand. It stays open meanwhile.` : def.store ? `Room for ${B.IMPROVE_STORE} more of everything.` : `Room for ${B.CARAVAN_IMPROVE} more loads on the carts.`}
        />
      )}
      {k?.k === 'nobody' && b.want === 0 && (
        <button type="button" class="btn btn-plain" onClick={() => act({ t: 'hands', id: b.id, want: places(b) })}>
          Open it again
        </button>
      )}
      {b.what !== 'hall' && (
        <button
          type="button"
          class="btn btn-plain"
          onClick={() =>
            setUi({
              confirm: {
                title: b.level === 0 ? 'Call it off?' : `Pull down the ${lower(def.name)}?`,
                text: `You’d get back ${plural(back.marks, 'mark')}${entries(back.goods).some(([, n]) => n > 0) ? ` and ${bundle(back.goods)}` : ''}. ${DEMOLISH[b.what] ?? ''}`.trim(),
                yes: b.level === 0 ? 'Call it off' : 'Pull it down',
                danger: true,
                run: () => {
                  if (act({ t: 'demolish', id: b.id }).ok) close();
                },
              },
            })
          }
        >
          {b.level === 0 ? 'Call it off' : 'Pull it down'}
        </button>
      )}
    </File>
  );
}

// ---------------------------------------------------------------------------------------------
// A settler
// ---------------------------------------------------------------------------------------------

const Need = ({ name, value, text }: { name: string; value: number; text: string }) => (
  <div class="need">
    <span>{name}</span>
    <Meter value={value} label={name} tone={value < 35 ? 'low' : ''} />
    <small>{text}</small>
  </div>
);

function SettlerFile({ sim, p }: { sim: Sim; p: Settler }) {
  const home = p.home === null ? undefined : sim.plan.byId.get(p.home);
  const lines: Line[] = [];
  const heading = feeling(sim, p, lines);
  const works = sim.s.buildings.filter((b) => places(b) > 0);
  const since = p.since * B.HOURS;
  const trade = p.trade && BUILDINGS[p.trade].name;
  const job = p.job === null ? undefined : sim.plan.byId.get(p.job);
  return (
    <File title={p.name} band={job ? bandOf(BUILDINGS[job.what].group) : '#d8cdb9'} under={doing(sim, p)}>
      <div class="file-top">
        <Bust art={settlerArt(p.look)} size={96} tint={job ? bandOf(BUILDINGS[job.what].group) : undefined} />
        <div>
          <p>
            Came in {lower(SEASONS[seasonOf(since)])} of year {yearOf(since)}, on day {dateOf(since)}.{' '}
            {home ? (
              <>
                Lives in a{' '}
                <button type="button" class="link" onClick={() => pick({ k: 'building', id: home.id })}>
                  {lower(BUILDINGS[home.what].name)}
                </button>
                .
              </>
            ) : (
              <b class="wont">Has nowhere to live.</b>
            )}
          </p>
          <p>
            <Tip tip={`A trade takes ${B.SKILL_DAYS} days to master and makes somebody ${Math.round(B.SKILL * 100)}% quicker at it. Changing trade means starting again.`}>
              {trade ? `${Math.round(p.skill * 100)}% of the way to knowing the ${lower(trade)}’s trade` : 'No trade yet'}
            </Tip>
          </p>
          <p>
            <Tip tip={`Their own money. They spend it in your store, and can owe you up to ${B.SLATE} marks.`}>
              {tenth(p.coin)} marks in their purse{p.slate >= 0.5 && `, and owes you ${tenth(p.slate)}`}
            </Tip>
          </p>
        </div>
      </div>

      <h3>Needs</h3>
      <Need name="Food" value={p.food} text={p.supper ? `${GOODS[p.supper].name}${p.supper === 'grain' ? ', boiled' : ''} last night` : p.since === dayOf(sim.s.tick) ? 'Hasn’t eaten here yet' : 'Went to bed hungry'} />
      <Need name="Warmth" value={p.warmth} text={p.warmth < 35 ? 'Cold' : 'Warm enough'} />
      <Need name="Coat" value={(p.coat / B.COAT) * 100} text={p.coat <= 0 ? 'In holes' : `${plural(Math.ceil(p.coat), 'day')} left in it`} />
      <Need name="Mood" value={p.mood} text={`${spirits(p.mood)}, and ${heading > p.mood + 2 ? 'rising' : heading < p.mood - 2 ? 'falling' : 'steady'}`} />
      <details class="why">
        <summary>What their mood is made of</summary>
        <Sum title="" lines={lines} total={`${Math.round(heading)} out of 100`} note="Their mood goes a quarter of the way there every evening." />
      </details>

      <h3>Job</h3>
      <label class="pick-job">
        <span class="sr">Change job</span>
        <select
          value={p.job ?? ''}
          onChange={(e) => {
            const to = e.currentTarget.value;
            act({ t: 'assign', who: p.id, job: to === '' ? null : Number(to) });
          }}
        >
          <option value="">No job</option>
          {works.map((b) => {
            const crew = crewOf(sim, b.id).length;
            return (
              <option key={b.id} value={b.id} disabled={b.id !== p.job && crew >= places(b)}>
                {BUILDINGS[b.what].name}, {crew} of {places(b)}
                {p.trade === b.what ? ' (knows the trade)' : ''}
              </option>
            );
          })}
        </select>
      </label>
      <p class="soft small">Moving somebody takes a place away where they were and adds one where they’re going.</p>
    </File>
  );
}

// ---------------------------------------------------------------------------------------------
// A bit of ground
// ---------------------------------------------------------------------------------------------

function HexFile({ sim, at }: { sim: Sim; at: number }) {
  const tile = sim.s.land[at]!;
  const def = TERRAINS[tile.t];
  const could = tile.own ? BUILDABLE.filter((d) => allowed(sim, d.id).ok && fits(sim, d.id, at).ok) : [];
  const later = tile.own ? BUILDABLE.filter((d) => d.rank > sim.s.rank && fits(sim, d.id, at).ok) : [];
  return (
    <File title={def.name} band="#c9d9a0" under={tile.own ? 'In your lease' : tile.t === 'water' ? 'Nobody’s' : 'The Crown’s'}>
      <p>{def.text}</p>
      {!tile.own && tile.t !== 'water' && (
        <Pay
          label="Buy the deed"
          sim={sim}
          can={canBuyDeed(sim, at)}
          price={{ marks: deedPrice(sim, at), goods: {} }}
          go={() => act({ t: 'deed', at })}
          note={`Each deed costs ${Math.round((B.DEED_GROWTH - 1) * 100)}% more than the last.`}
        />
      )}
      {tile.own && tile.t === 'forest' && (
        <Pay
          label="Clear it"
          sim={sim}
          can={afford(sim, B.CLEAR_COST)}
          price={{ marks: B.CLEAR_COST, goods: {} }}
          go={() =>
            setUi({
              confirm: {
                title: 'Clear the forest?',
                text: `You’d get ${B.CLEAR_TIMBER} timber and a meadow. It won’t grow back, and nor will the owls.`,
                yes: 'Clear it',
                run: () => void act({ t: 'clear', at }),
              },
            })
          }
          note={`Brings in ${B.CLEAR_TIMBER} timber and leaves a meadow.`}
        />
      )}
      {could.length > 0 && (
        <>
          <h3>What could go here</h3>
          <ul class="could">
            {could.map((d) => {
              const price = priceToBuild(d.id);
              const worth = prospect(sim, d.id, at);
              return (
                <li key={d.id}>
                  <Plot what={d.id} on={tile.t} />
                  <div>
                    <b>{d.name}</b>
                    {worth.lines.length > 0 ? (
                      <Tip tip={() => <Sum title={worth.text} lines={worth.lines} />}>
                        <small>{worth.text}</small>
                      </Tip>
                    ) : (
                      <small>{worth.text}</small>
                    )}
                  </div>
                  <button type="button" class={`ticket ${afford(sim, price.marks, price.goods).ok ? 'can' : ''}`} onClick={() => act({ t: 'place', what: d.id, at })} aria-label={`Build ${a(d.id)} here`}>
                    <Cost sim={sim} price={price} />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {later.length > 0 && <p class="soft">With a better charter: {later.map((d) => `${lower(d.name)} (${lower(CHARTERS[d.rank]!.name)})`).join(', ')}.</p>}
    </File>
  );
}

/** Whichever file is open. If what it was about has gone, it puts itself away. */
export function Inspector({ sim }: { sim: Sim }) {
  const { picked } = ui;
  if (!picked) return null;
  if (picked.k === 'building') {
    const b = sim.plan.byId.get(picked.id);
    return b ? <BuildingFile key={b.id} sim={sim} b={b} /> : null;
  }
  if (picked.k === 'settler') {
    const p = sim.s.settlers.find((x) => x.id === picked.id);
    return p ? <SettlerFile key={p.id} sim={sim} p={p} /> : null;
  }
  const b = sim.plan.at[picked.at];
  return b ? <BuildingFile key={b.id} sim={sim} b={b} /> : <HexFile key={`h${picked.at}`} sim={sim} at={picked.at} />;
}

/** Whether there's anything to show, for the layout. */
export function filed(sim: Sim): boolean {
  const { picked } = ui;
  if (!picked) return false;
  if (picked.k === 'building') return sim.plan.byId.has(picked.id);
  return picked.k === 'hex' || sim.s.settlers.some((p) => p.id === picked.id);
}
