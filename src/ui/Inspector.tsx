/** The file on whatever has been pressed: a building, somebody, or a bit of ground. */
import type { ComponentChildren } from 'preact';
import { setUi, ui } from '../app/store';
import { B, BUILDABLE, BUILDINGS, CHARTERS, EVENTS, GOODS, SEASONS, TERRAINS, type BuildingId, type Price } from '../data';
import { Badge } from '../render/art/Badge';
import { settlerArt } from '../render/art/cast';
import { Good } from '../render/art/goods';
import { goingOnAt } from '../render/board/Land';
import { sceneOf } from '../render/board/news';
import {
  afford, allowed, bentOf, canBuyDeed, canImprove, canMend, comfort, crewOf, crewPace, dayOf, deedPrice, entries, feeling, felled, fits, jobOf, learns, listed, living, lower, mastered, num, output,
  paceOf, places, plural, priceToBuild, priceToImprove, priceToMend, rate, recipeOf, remains, salvage, seasonOf, sentence, shortfall, snag, spirits, stageOf, steps, upkeepOf, upper, wanted, yearOf,
  type Building, type Line, type Result, type Settler, type Sim,
} from '../sim';
import { Bust, Clears, Cost, Fact, Meter, Part, Press, Stepper, Tick } from './bits';
import { partyAt } from './Cheer';
import { act, eventBadge, pick } from './control';
import { Icon } from './Icon';
import { Plot } from './pages/Build';
import { born, doing } from './pages/People';
import { a, about, bundle, forMore, marks, prospect, status, tenth } from './say';
import { Short } from './Short';
import { Sum, Tip } from './Tip';

const close = (): void => setUi({ picked: null });

const File = ({ title, under, wrong = false, children }: { title: string; under: ComponentChildren; wrong?: boolean; children: ComponentChildren }) => (
  <section class="file" aria-label={title}>
    <header class="file-head">
      <div>
        <h2>{title}</h2>
        <p class={wrong ? 'wont' : 'soft'}>{under}</p>
      </div>
      <button type="button" class="quiet" onClick={close} aria-label="Close" title="Close (Esc)">
        <Icon name="close" size={18} />
      </button>
    </header>
    {children}
  </section>
);

/** Something to spend on, with a word about it, or the reason it can't be done. */
const Pay = ({ sim, label, can, price, go, note, main = false }: { sim: Sim; label: string; can: Result; price: Price; go: () => void; note: string; main?: boolean }) => (
  <>
    <Press main={main} can={can.ok} sum={<Cost sim={sim} price={price} />} go={go}>
      {label}
    </Press>
    <p class="soft">{can.ok ? note : shortfall(sim, price) ? <Short sim={sim} price={price} /> : can.why}</p>
  </>
);

// ---------------------------------------------------------------------------------------------
// A building
// ---------------------------------------------------------------------------------------------

/** Faces to press. Say what they're there to do, and it says who's good at it. */
const People = ({ list, none, what }: { list: readonly Settler[]; none: string; what?: BuildingId }) =>
  list.length === 0 ? (
    <p class="soft">{none}</p>
  ) : (
    <ul class="heads">
      {list.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => pick({ k: 'settler', id: p.id })} title={`${p.name}. ${spirits(p.mood)}.`}>
            <Bust art={settlerArt(p.look)} size={44} />
            <span>{p.name.split(' ')[0]}</span>
            {what && mastered(p) && p.trade === what ? <small>master</small> : what && bentOf(p) === what && <small>born to it</small>}
          </button>
        </li>
      ))}
    </ul>
  );

/** What it makes, how fast and why. */
function Makes({ sim, b }: { sim: Sim; b: Building }) {
  const r = recipeOf(sim, b);
  if (!r) return null;
  const [good, n] = entries(output(sim, b))[0] ?? [entries(r.makes)[0]![0], 0];
  const name = lower(GOODS[good].name);
  return (
    <Fact
      name="Makes"
      long
      tip={() => {
        const lines: Line[] = [];
        const pace = rate(sim, b, lines);
        const [light, each] = [B.DAYLIGHT[seasonOf(sim.s.tick)], entries(r.makes)[0]![1]];
        return (
          <Sum
            title={`${tenth(n)} ${name} a day`}
            lines={lines}
            total={`${tenth(pace)} hours’ work an hour`}
            note={`Times ${light} hours of daylight. ${r.uses ? `${bundle(r.uses)} into ` : ''}${num(each)} ${name} takes ${r.hours} hours’ work. So far today it’s made ${num(b.today)}, and yesterday it made ${num(b.yesterday)}.`}
          />
        );
      }}
    >
      {tenth(n)} {name} a day
    </Fact>
  );
}

/** What anybody ought to know before they pull it down. */
function warning(sim: Sim, b: Building): string {
  const { marks: coin, goods, lost } = remains(sim, b);
  const whole = Object.fromEntries(entries(goods).filter(([, n]) => n >= 1));
  const promised = entries(salvage(b).goods);
  return [
    `You’d get back ${plural(coin, 'mark')}${entries(whole).length > 0 ? ` and ${bundle(whole, (n) => num(Math.floor(n)))}` : ''}.`,
    ...(promised.some(([g, n]) => (goods[g] ?? 0) < n) ? [`There’s no room for ${entries(whole).length > 0 ? 'the rest' : 'the stone and timber'}.`] : []),
    ...(entries(lost).length > 0 ? [`Without it there’d be nowhere to keep ${bundle(lost, (n) => num(Math.ceil(n)))}.`] : []),
    DEMOLISH[b.what] ?? '',
  ].join(' ').trim();
}

const DEMOLISH: Partial<Record<BuildingId, string>> = { cottage: 'Whoever lives there will need somewhere else to.', townhouse: 'Whoever lives there will need somewhere else to.' };

/** What's going on in there, if it's anything out of the ordinary. */
const News = ({ sim, at }: { sim: Sim; at: number }) => (
  <>
    {goingOnAt(sim, at).map((h) => (
      <p key={h.id} class="going">
        <Badge name={eventBadge(h.id)} size={28} />
        <span>
          <b>{EVENTS[h.id].name}</b>, {forMore(sim, h)}. {about(h)}
        </span>
      </p>
    ))}
  </>
);

function BuildingFile({ sim, b }: { sim: Sim; b: Building }) {
  const def = BUILDINGS[b.what];
  const { text, ok } = status(sim, b);
  const k = snag(sim, b);
  const helpers = sim.s.settlers.filter((p) => p.site === b.id);
  const going = b.level > 0 && !b.hurt;
  const pull = b.level === 0 ? 'Call it off' : 'Pull it down';
  const stage = stageOf(b);
  const stages = def.stages && def.stages.length + 1;
  const news = goingOnAt(sim, b.at)[0];
  return (
    <File title={def.name} under={stages && (stage || b.level === 0) ? `${text}. ${b.level} of ${stages} stages done` : def.improves && b.level > 1 ? `${text}. Improved ${b.level === 2 ? 'once' : 'twice'}` : text} wrong={!ok}>
      <div class="file-top">
        <Plot what={b.what} on={sim.s.land[b.at]!.t} level={b.level} stage={b.todo > jobOf(b) * 0.66 ? 0 : b.todo > jobOf(b) * 0.33 ? 1 : 2} variant={b.id} busy={b.todo > 0 && b.level > 0} hurt={b.hurt} scene={news && sceneOf(news)} town={news?.town} />
        <p>{def.text}</p>
      </div>
      <News sim={sim} at={b.at} />

      {b.todo > 0 && (
        <>
          <Meter value={jobOf(b) - b.todo} max={jobOf(b)} label="How far along it is" />
          <p>
            <Tip tip={`One crew comes with the price and works in daylight. Settlers with nothing else to do lend a hand, up to ${B.HELPERS} at each site.`}>
              About {plural(Math.max(1, Math.ceil(b.todo / crewPace(sim, b))), 'day')} to go
            </Tip>
            , with {helpers.length === 0 ? 'nobody' : plural(helpers.length, 'settler')} helping.
          </p>
        </>
      )}
      {b.hurt && b.todo === 0 && (
        <Pay main label="Mend it" sim={sim} can={canMend(sim, b)} price={priceToMend(sim, b.what)} go={() => act({ t: 'mend', id: b.id })} note={`It’s shut until then. ${plural(Math.ceil(def.crew * B.REPAIR), 'day')} for one crew.`} />
      )}

      {going && def.pick && (
        <div class="seg" role="group" aria-label="What to make">
          {def.recipes!.map((x, i) => (
            <button key={x.name} type="button" class={b.recipe === i ? 'on' : ''} aria-pressed={b.recipe === i} onClick={() => act({ t: 'recipe', id: b.id, recipe: i })}>
              <Good id={entries(x.makes)[0]![0]} size={20} /> {x.name}
            </button>
          ))}
        </div>
      )}
      <dl class="facts">
        {going && <Makes sim={sim} b={b} />}
        <Clears sim={sim} it={b} />
        {going && b.waits && b.use < 0.9 && crewOf(sim, b.id).length > 0 && (
          <Fact name="At work" tip={`Lately. The rest of the time ${b.waits.k === 'without' ? 'they’re waiting for' : 'there’s nowhere to put any more'} ${lower(GOODS[b.waits.good].name)}.`}>
            {Math.round(b.use * 100)}% of the time
          </Fact>
        )}
        {def.beds && going && (
          <Fact
            name="Comfort"
            tip={() => {
              const lines: Line[] = [];
              const n = comfort(sim, b.what, b.at, lines);
              return <Sum title="Comfort" lines={lines} total={`${Math.round(n)} out of 100`} note="People are happier in better homes, and move to one when a bed comes free." />;
            }}
          >
            {Math.round(comfort(sim, b.what, b.at))}%
          </Fact>
        )}
        {def.store && b.level > 0 && (
          <Fact name="Room for" tip={`In all your stores between them. ${num(sim.s.buildings.filter((x) => BUILDINGS[x.what].recipes && steps(x.at, b.at) <= 2).length)} workplaces are within two hexes of this one.`}>
            {num(sim.plan.room)} of each
          </Fact>
        )}
        {def.reach && b.level > 0 && (
          <Fact name="Good for" tip={`Within ${plural(def.reach, 'hex', 'hexes')} of it.`}>
            {plural(sim.s.buildings.filter((x) => BUILDINGS[x.what].beds && x.level > 0 && steps(x.at, b.at) <= def.reach!).length, 'home')}
          </Fact>
        )}
        {def.effects && stages && (
          <Fact name={going && !stage ? 'What it does' : 'Once it’s finished'} long>
            {sentence(def.effects)}
          </Fact>
        )}
        <Fact
          name="Upkeep"
          tip={() => {
            const lines: Line[] = [];
            const n = upkeepOf(sim, b, lines);
            if (n === 0) return <p>Nothing until it’s {stages ? 'finished' : 'open'}, and then {tenth(def.upkeep)} marks a day.</p>;
            return <Sum title="Upkeep" lines={lines} total={`${marks(n)} a day`} note={def.improves ? 'Whether or not anybody turns up, and more for each improvement.' : 'Whether or not anybody turns up.'} />;
          }}
        >
          {tenth(upkeepOf(sim, b) || def.upkeep)} a day
        </Fact>
      </dl>

      {places(b) > 0 && (
        <Part title="Hands" aside={<Stepper label="Hands wanted" value={wanted(b)} min={0} max={places(b)} show={`${wanted(b)} of ${places(b)}`} set={(n) => act({ t: 'hands', id: b.id, want: n })} />}>
          <People what={b.what} list={crewOf(sim, b.id)} none={wanted(b) === 0 ? 'Closed, at your request.' : 'Nobody yet. Somebody will come when there’s somebody spare.'} />
          {k?.k === 'nobody' && b.want === 0 && (
            <button type="button" class="btn btn-plain" onClick={() => act({ t: 'hands', id: b.id, want: places(b) })}>
              Open it again
            </button>
          )}
          <Tip plain tip="Fills its places before anywhere else does, when there aren’t enough hands to go round.">
            <Tick on={b.first} set={(on) => act({ t: 'first', id: b.id, on })}>
              First pick of anybody spare
            </Tick>
          </Tip>
        </Part>
      )}
      {def.beds && going && (
        <Part title="Residents">
          <People list={living(sim, b.id)} none="Empty. New settlers will find it." />
        </Part>
      )}

      <footer>
        {stage && going && b.todo === 0 && (
          <Pay
            main
            label={stage.name}
            sim={sim}
            can={canImprove(sim, b)}
            price={priceToImprove(sim, b)}
            go={() => act({ t: 'improve', id: b.id })}
            note={`${plural(stage.crew, 'day')} for one crew, and less with help.`}
          />
        )}
        {def.improves && going && b.todo === 0 && b.level < B.LEVELS && (
          <Pay
            label="Improve it"
            sim={sim}
            can={canImprove(sim, b)}
            price={priceToImprove(sim, b)}
            go={() => act({ t: 'improve', id: b.id })}
            note={def.recipes ? `${Math.round(B.IMPROVE * 100)}% more an hour, and room for one more hand. It stays open meanwhile.` : def.store ? `Room for ${B.IMPROVE_STORE} more of everything.` : `Room for ${B.CARAVAN_IMPROVE} more loads on the carts.`}
          />
        )}
        {b.what !== 'hall' && (
          <button
            type="button"
            class="link"
            onClick={() =>
              setUi({
                confirm: {
                  title: b.level === 0 ? 'Call it off?' : `Pull down the ${lower(def.name)}?`,
                  text: warning(sim, b),
                  yes: pull,
                  danger: true,
                  run: () => {
                    if (act({ t: 'demolish', id: b.id }).ok) close();
                  },
                },
              })
            }
          >
            {pull}
          </button>
        )}
      </footer>
    </File>
  );
}

// ---------------------------------------------------------------------------------------------
// A settler
// ---------------------------------------------------------------------------------------------

/** How much of it they know, how quick that makes them, and how soon they'll know the rest. */
function Trade({ sim, p, job }: { sim: Sim; p: Settler; job: Building | undefined }) {
  const at = job?.what;
  const about = (): ComponentChildren => {
    const [pace, learning]: Line[][] = [[], []];
    const n = at ? paceOf(p, at, pace) : 0;
    const days = Math.ceil((1 - (p.trade === at ? p.skill : 0)) / learns(sim, p, learning));
    return (
      <>
        {at && <Sum title="How quick they are" lines={pace!} total={`×${Math.round(n * 100) / 100}`} />}
        <p>
          A trade takes {B.SKILL_DAYS} days to master, and makes somebody {Math.round(B.SKILL * 100)}% quicker at it. Changing trade means starting again.
        </p>
        {at && !(p.trade === at && mastered(p)) && (
          <p>
            {plural(days, 'more day')} of this will do it{learning!.length > 0 && `: ${listed(learning!.map((l) => `${lower(l.text)}, so ×${l.mul}`))}`}.
          </p>
        )}
      </>
    );
  };
  return (
    <Fact name="Trade" long tip={about}>
      {p.trade && p.trade !== at && `${upper(BUILDINGS[p.trade].folk!)}, `}
      {!p.trade ? 'None yet' : mastered(p) ? 'nothing left to learn' : `${Math.round(p.skill * 100)}% learnt`}
    </Fact>
  );
}

function SettlerFile({ sim, p }: { sim: Sim; p: Settler }) {
  const home = p.home === null ? undefined : sim.plan.byId.get(p.home);
  const lines: Line[] = [];
  const heading = feeling(sim, p, lines);
  const since = p.since * B.HOURS;
  const job = p.job === null ? undefined : sim.plan.byId.get(p.job);
  const made = sim.s.shown.find((m) => m.by === p.name && m.of === p.trade);
  const ate = p.supper ? `${GOODS[p.supper].name}${p.supper === 'grain' ? ', boiled' : ''} last night` : p.since === dayOf(sim.s.tick) ? 'Hasn’t eaten here yet' : 'Went to bed hungry';
  const need = (name: string, value: number, text: string, tip = `${Math.round(value)} out of 100.`) => (
    <Fact name={name} long tip={tip}>
      <span class={value < 35 ? 'wont' : ''}>{text}</span>
    </Fact>
  );
  return (
    <File title={p.name} under={doing(sim, p)}>
      <div class="file-top">
        <Bust art={settlerArt(p.look)} size={96} />
        <p>
          Came in {lower(SEASONS[seasonOf(since)])} of year {yearOf(since)}.{' '}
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
          )}{' '}
          <Tip tip={`${Math.round((B.BENT.pace - 1) * 100)}% quicker at it than anybody else would be, and learns it ${B.BENT.learns} times as fast.`}>{upper(born(p))}</Tip>.
        </p>
      </div>
      <dl class="facts">
        <Fact
          name="Mood"
          long
          tip={() => <Sum title={`Mood: ${Math.round(p.mood)} out of 100`} lines={lines} total={`${Math.round(heading)} out of 100`} note="Their mood goes a quarter of the way there every evening." />}
        >
          <span class={p.mood < 35 ? 'wont' : ''}>
            {spirits(p.mood)}, and {heading > p.mood + 2 ? 'rising' : heading < p.mood - 2 ? 'falling' : 'steady'}
          </span>
        </Fact>
        {need('Food', p.food, ate)}
        {need('Warmth', p.warmth, `${p.warmth < 35 ? 'Cold' : 'Warm enough'}, ${p.coat <= 0 ? 'and no coat' : `${plural(Math.ceil(p.coat), 'day')} left in the coat`}`)}
        <Trade sim={sim} p={p} job={job} />
        {made && (
          <Fact name="Made" long tip={BUILDINGS[made.of].masterpiece!.text}>
            {BUILDINGS[made.of].masterpiece!.name}, now in the Hall
          </Fact>
        )}
        <Fact name="Purse" long tip={`Their own money. They spend it in your store, and can owe you up to ${B.SLATE} marks.`}>
          {marks(p.coin)}
          {p.slate >= 0.5 && `, and owes you ${tenth(p.slate)}`}
        </Fact>
      </dl>
      <label class="pick-job">
        <span>Change job</span>
        <select
          value={p.job ?? ''}
          onChange={(e) => {
            const to = e.currentTarget.value;
            act({ t: 'assign', who: p.id, job: to === '' ? null : Number(to) });
          }}
        >
          <option value="">No job</option>
          {sim.s.buildings
            .filter((b) => places(b) > 0)
            .map((b) => {
              const crew = crewOf(sim, b.id).length;
              return (
                <option key={b.id} value={b.id}>
                  {BUILDINGS[b.what].name}, {crew} of {places(b)}
                  {bentOf(p) === b.what ? ', born to it' : p.trade === b.what && ', knows the trade'}
                </option>
              );
            })}
        </select>
      </label>
      <p class="soft">They’ll stay where you put them. If there’s no place going, whoever’s least use there changes with them.</p>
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
  const whose = tile.own ? 'In your lease' : tile.t === 'water' ? 'Nobody’s' : 'The Crown’s';
  const news = goingOnAt(sim, at)[0];
  const party = at === partyAt(sim);
  const timber = Math.floor(felled(sim));
  return (
    <File title={party ? 'A party' : news ? EVENTS[news.id].name : def.name} under={party ? 'It’s for you' : news ? upper(forMore(sim, news)) : whose}>
      {party || news ? (
        <div class="file-top">
          <Plot on={tile.t} scene={news ? sceneOf(news) : 'party'} town={news?.town} />
          <p>{news ? about(news) : 'The pig had a name until this morning. There’ve been speeches, and somebody slept through yours.'}</p>
        </div>
      ) : (
        <p>{def.text}</p>
      )}
      {(party || news) && could.length > 0 && <p class="soft">If you build here, they’ll move over.</p>}
      {!tile.own && tile.t !== 'water' && (
        <Pay
          main
          label="Buy the deed"
          sim={sim}
          can={canBuyDeed(sim, at)}
          price={{ marks: deedPrice(sim, at), goods: {} }}
          go={() => act({ t: 'deed', at })}
          note={`Each deed costs ${Math.round((B.DEED_GROWTH - 1) * 100)}% more than the last.`}
        />
      )}
      {could.length > 0 && (
        <Part title="What could go here">
          <ul class="list could">
            {could.map((d) => {
              const price = priceToBuild(sim, d.id);
              const worth = prospect(sim, d.id, at);
              return (
                <li key={d.id}>
                  <Plot what={d.id} on={tile.t} />
                  <span>
                    <b>{d.name}</b>
                    <small>{worth.lines.length > 0 ? <Tip tip={() => <Sum title={worth.text} lines={worth.lines} />}>{worth.text}</Tip> : worth.text}</small>
                  </span>
                  <button type="button" class={`price ${afford(sim, price.marks, price.goods).ok ? 'can' : ''}`} onClick={() => act({ t: 'place', what: d.id, at })}>
                    <span class="sr">Build {a(d.id)} here: </span>
                    <Cost sim={sim} price={price} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Part>
      )}
      {later.length > 0 && <p class="soft">With a better charter: {later.map((d) => `${lower(d.name)} (${lower(CHARTERS[d.rank]!.name)})`).join(', ')}.</p>}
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
                text: `You’d get a meadow${timber >= 1 ? ` and ${timber} timber` : ''}.${timber < B.CLEAR_TIMBER ? ' There’s no room for more.' : ''} The wood won’t grow back, and nor will the owls.`,
                yes: 'Clear it',
                run: () => void act({ t: 'clear', at }),
              },
            })
          }
          note={`Leaves a meadow${timber >= 1 ? ` and ${timber} timber` : ''}.`}
        />
      )}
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
