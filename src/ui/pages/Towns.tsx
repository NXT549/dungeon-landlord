/** Prices up the road, the carts on it, and what to put on the next ones. */
import type { ComponentChildren } from 'preact';
import { goTo, notice, setUi, ui } from '../../app/store';
import { B, BUILDINGS, CHARTERS, GOODS, GOOD_LIST, TOWNS, TOWN_LIST, type Bundle, type GoodId, type TownId } from '../../data';
import { Good } from '../../render/art/goods';
import { Carts, Road, TownPicture } from '../../render/towns';
import {
  buyCost, canSend, cartRoom, clamp, danger, duty, entries, inDays, listed, loadsOf, lower, num, open, outFrom, percent, plural, priceOf, quote, roadCost, roadDays, saleValue, shut,
  suggest, usualPrice,
  type Building, type Caravan, type Line, type Sim, type TripPlan,
} from '../../sim';
import { Away, Fact, Goods, Marks, Press, Seg, Stepper, Term, Tick } from '../bits';
import { act } from '../control';
import { Icon } from '../Icon';
import { a, bundle, cents, dime, hundredths, marks, signed } from '../say';
import { Sum, Tip } from '../Tip';

const days = (n: number): string => plural(Math.round(n * 10) / 10, 'day');
const step = (g: GoodId): number => (GOODS[g].price >= 15 ? 1 : 5);

// ---------------------------------------------------------------------------------------------
// What things fetch elsewhere
// ---------------------------------------------------------------------------------------------

/** Whether one is worth taking there, or bringing back, once everybody has had their cut. */
function worth(sim: Sim, town: TownId, g: GoodId): 'take' | 'bring' | null {
  const home = saleValue(sim, 'home', g, 1);
  if (saleValue(sim, town, g, 1) * (1 - duty(sim, town)) > home * 1.1) return 'take';
  return buyCost(sim, town, g, 1) * 1.1 < home ? 'bring' : null;
}

function Prices({ sim }: { sim: Sim }) {
  return (
    <>
      <table class="prices">
        <thead>
          <tr>
            <th scope="col">
              <span class="sr">Good</span>
            </th>
            <th scope="col">Here</th>
            {TOWN_LIST.map((t) => (
              <th key={t.id} scope="col">
                {/* Merrowport won't fit on one line, and nobody there will hear of a shorter name. */}
                {t.name.replace('wp', 'w\u00adp')}
                {shut(sim, t.id) && <small class="wont">Shut</small>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {GOOD_LIST.map(({ id: g, name }) => (
            <tr key={g}>
              <th scope="row">
                <Tip
                  tip={() => (
                    <>
                      <h4>{name}</h4>
                      <table class="sum">
                        <tbody>
                          <tr>
                            <th scope="row">Here</th>
                            <td>{cents(priceOf(sim, 'home', g))}</td>
                            <td class="soft">usually {cents(usualPrice('home', g))}</td>
                          </tr>
                          {TOWN_LIST.map((t) => (
                            <tr key={t.id}>
                              <th scope="row">{t.name}</th>
                              <td>{cents(priceOf(sim, t.id, g))}</td>
                              <td class="soft">usually {cents(usualPrice(t.id, g))}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  )}
                >
                  <Good id={g} size={24} />
                  <span>{name}</span>
                </Tip>
              </th>
              <td>{dime(priceOf(sim, 'home', g))}</td>
              {TOWN_LIST.map((t) => {
                const way = worth(sim, t.id, g);
                return (
                  <td key={t.id} class={way ?? ''}>
                    {way && <Icon name={way === 'take' ? 'up' : 'down'} size={10} />}
                    {way && <span class="sr">{way === 'take' ? 'worth taking there: ' : 'worth bringing back: '}</span>}
                    {dime(priceOf(sim, t.id, g))}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p class="price-key">
        <span class="take">
          <Icon name="up" size={10} /> worth taking there
        </span>
        <span class="bring">
          <Icon name="down" size={10} /> worth bringing back
        </span>
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Yours, on the road
// ---------------------------------------------------------------------------------------------

function Trip({ sim, c, yard }: { sim: Sim; c: Caravan; yard: Building | undefined }) {
  const share = clamp((sim.s.tick - c.from) / Math.max(1, c.until - c.from), 0, 1);
  const { name } = TOWNS[c.town];
  const carrying = entries(c.load).some(([, n]) => n >= 1);
  return (
    <article class="trip">
      <div class="trip-view">
        <div class="trip-road">
          <Road />
          <span class="trip-carts" style={{ left: `${(16 + 74 * (c.home ? 1 - share : share)).toFixed(1)}%` }}>
            <Carts home={c.home} />
          </span>
        </div>
        <TownPicture id={c.town} />
      </div>
      <h4>{c.home ? `Coming home from ${name}` : `On the way to ${name}`}</h4>
      <p>
        <Tip tip={c.home ? 'Then it’s unloaded, and whatever it took goes in the treasury.' : `Then they sell what they have, buy what you asked for and turn round.`}>{inDays(sim, c.until)} to go</Tip>
        {carrying ? ', carrying ' : ', carrying nothing'}
        {carrying && <Goods bundle={Object.fromEntries(entries(c.load).filter(([, n]) => n >= 1))} of={(n) => num(Math.floor(n))} />}
        {c.coin >= 1 && (
          <>
            {' and '}
            <Tip tip={c.home ? 'What’s left of what they took, after what they bought.' : 'What you sent along for buying things with.'}>{marks(Math.floor(c.coin))}</Tip>
          </>
        )}
        .{c.guards && ' It has guards.'}
      </p>
      {yard?.plan?.repeat && (
        <p>
          It’ll go again when it’s back.{' '}
          <button type="button" class="link" onClick={() => act({ t: 'stay', yard: c.yard })}>
            Keep it at home
          </button>
        </p>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------------------------
// The next one
// ---------------------------------------------------------------------------------------------

const Places = ({ sim, town, set }: { sim: Sim; town: TownId; set: (id: TownId) => void }) => (
  <div class="places" role="group" aria-label="Where to">
    {TOWN_LIST.map((t) => (
      <button key={t.id} type="button" class={t.id === town ? 'on' : ''} aria-pressed={t.id === town} onClick={() => set(t.id)}>
        <TownPicture id={t.id} />
        {t.name}
        {shut(sim, t.id) && <small class="wont">Gates shut</small>}
      </button>
    ))}
  </div>
);

/** What goes, or what comes back. It lists what's worth it, and anything else can be asked for. */
function Load({ sim, yard, plan, side, set }: { sim: Sim; yard: Building; plan: TripPlan; side: 'load' | 'buy'; set: (patch: Partial<TripPlan>) => void }) {
  const room = cartRoom(sim, yard);
  const { town } = plan;
  const out = side === 'load';
  const on = plan[side];
  const left = room - loadsOf(on);
  const could = GOOD_LIST.map((g) => g.id).filter((g) => on[g] || !out || sim.s.stock[g] >= 1);
  const list = could.filter((g) => on[g] || worth(sim, town, g) === (out ? 'take' : 'bring'));
  const put = (g: GoodId, to: number): void => {
    const next: Bundle = { ...on, [g]: Math.floor(to) };
    if (to < 1) delete next[g];
    set({ [side]: next });
  };
  /** As many as there's room for, and to be had. */
  const most = (g: GoodId): number => Math.max(on[g] ?? 0, Math.floor(Math.min(out ? sim.s.stock[g] : Infinity, (on[g] ?? 0) + left / GOODS[g].loads)));
  const there = (g: GoodId): string => `${dime(priceOf(sim, 'home', g))} here, ${dime(priceOf(sim, town, g))} there`;
  return (
    <section class="cargo" aria-label={out ? 'Take' : 'Bring back'}>
      <h4>
        {out ? 'Take' : 'Bring back'}
        <Tip
          tip={() => {
            const lines: Line[] = [];
            cartRoom(sim, yard, lines);
            return <Sum title="Room on the carts" lines={lines} total={plural(room, 'load')} note="Each way. Timber and ore take two for each, and stone takes three." />;
          }}
        >
          {num(loadsOf(on))} of {room} loads
        </Tip>
      </h4>
      <ul class="list">
        {list.map((g) => (
          <li key={g}>
            <Good id={g} size={28} />
            <Tip tip={`${cents(priceOf(sim, 'home', g))} here, and ${cents(priceOf(sim, town, g))} in ${TOWNS[town].name}, where it’s usually ${cents(usualPrice(town, g))}. Both move as you trade.`}>
              <b>{GOODS[g].name}</b>
              <small>{there(g)}</small>
            </Tip>
            <Stepper label={`${GOODS[g].name} to ${out ? 'take' : 'bring back'}`} value={on[g] ?? 0} min={0} max={most(g)} step={step(g)} set={(n) => put(g, n)} />
          </li>
        ))}
      </ul>
      {list.length === 0 && <p class="soft">{out ? 'Nothing you have fetches enough more there to be worth the trip.' : 'Nothing’s cheap enough there to be worth the trip.'}</p>}
      <select aria-label={out ? 'Take something else' : 'Bring back something else'} value="" onChange={(e) => put(e.currentTarget.value as GoodId, Math.min(step(e.currentTarget.value as GoodId), most(e.currentTarget.value as GoodId)))}>
        <option value="">Something else…</option>
        {could
          .filter((g) => !list.includes(g))
          .map((g) => (
            <option key={g} value={g} disabled={most(g) < 1}>
              {GOODS[g].name}: {there(g)}
            </option>
          ))}
      </select>
    </section>
  );
}

/** How it ought to go, line by line. */
function Reckoning({ sim, plan }: { sim: Sim; plan: TripPlan }) {
  const q = quote(sim, plan);
  const name = (g: GoodId, n: number): string => `${num(n)} ${lower(GOODS[g].name)}`;
  const lines: Line[] = [
    ...q.sales.map((x): Line => ({ text: `Sell ${name(x.good, x.qty)}`, add: x.coin })),
    ...(q.duty >= 0.5 ? [{ text: `${TOWNS[plan.town].name}’s duty of ${percent(duty(sim, plan.town))}`, add: -q.duty }] : []),
    ...q.purchases.filter((x) => x.qty > 0).map((x): Line => ({ text: `Buy ${name(x.good, x.qty)}`, add: -x.coin })),
    { text: 'Feeding the drivers and the mule', add: -q.road },
    ...(q.guards ? [{ text: 'Guards', add: -q.guards }] : []),
  ];
  const back = Object.fromEntries(q.purchases.filter((x) => x.qty > 0).map((x) => [x.good, x.qty]));
  const here = q.profit - q.coin;
  return (
    <dl class="facts reckoning">
      <Fact name="Into the treasury" tip={() => <Sum title="At today’s prices" lines={lines} total={signed(q.coin)} note="The road takes days, and prices don’t wait. This is a guess." />}>
        {signed(q.coin)}
      </Fact>
      <Fact
        name={q.profit < 0 ? 'Worse off by' : 'Better off by'}
        tip={() => (
          <Sum
            title="Against staying at home"
            lines={[{ text: 'Into the treasury', add: q.coin }, { text: entries(back).length ? 'What it brings back, less what the load would fetch here' : 'What the load would fetch here', add: here }]}
            total={signed(q.profit)}
            note="All of it at your own market’s prices today."
          />
        )}
      >
        <span class={q.profit < 0 ? 'wont' : ''}>{num(Math.round(Math.abs(q.profit)))}</span>
      </Fact>
    </dl>
  );
}

function Planner({ sim, yard }: { sim: Sim; yard: Building }) {
  const first = yard.plan ?? { town: 'ashby', load: {}, buy: {}, purse: 0, guards: false, repeat: false };
  const plan: TripPlan = ui.trip?.yard === yard.id ? ui.trip.plan : first;
  const set = (patch: Partial<TripPlan>): void => setUi({ trip: { yard: yard.id, plan: { ...plan, ...patch } } });
  const can = canSend(sim, yard, plan);
  const front = plan.purse + roadCost(plan.town) + (plan.guards ? B.GUARDS : 0);
  const empty = loadsOf(plan.load) + loadsOf(plan.buy) === 0;
  const load = (): void => {
    const { load: out, buy } = suggest(sim, yard, plan.town, plan.purse);
    if (entries(out).length + entries(buy).length === 0) notice('news', 'wagon', 'Nothing worth the trip', `What you have to spare fetches as much here as in ${TOWNS[plan.town].name}.`, 5);
    set({ load: out, buy });
  };
  return (
    <>
      <Places sim={sim} town={plan.town} set={(town) => set({ town })} />
      <p>
        {TOWNS[plan.town].text} It’s{' '}
        <Tip
          tip={() => {
            const lines: Line[] = [];
            const n = roadDays(sim, plan.town, lines);
            return <Sum title={`The road to ${TOWNS[plan.town].name}`} lines={lines} total={days(n)} note="Winter makes everywhere further." />;
          }}
        >
          {days(roadDays(sim, plan.town))}
        </Tip>{' '}
        each way, and they take{' '}
        <Tip
          tip={() => {
            const lines: Line[] = [];
            const n = duty(sim, plan.town, lines);
            return (
              <Sum
                title="Duty, in parts of a hundred"
                lines={hundredths(lines)}
                total={percent(n)}
                note={`It falls as they get to know you, a point for every ${B.GOODWILL_MARKS} marks of trade. You have ${num(Math.floor(sim.s.goodwill[plan.town]))} points there, out of 100.`}
              />
            );
          }}
        >
          {percent(duty(sim, plan.town))} duty
        </Tip>{' '}
        on what you sell.
      </p>
      <div class="buttons">
        <button type="button" class="btn btn-plain" onClick={load}>
          Load it for me
        </button>
        {!empty && (
          <button type="button" class="btn btn-plain" onClick={() => set({ load: {}, buy: {} })}>
            Unload
          </button>
        )}
      </div>
      <Load sim={sim} yard={yard} plan={plan} side="load" set={set} />
      <Load sim={sim} yard={yard} plan={plan} side="buy" set={set} />
      <ul class="list terms">
        <Term name="Purse" note="For buying things there" tip="On top of whatever the load fetches. They bring back what they don’t spend.">
          <Stepper label="Marks to send along" value={plan.purse} min={0} max={Math.max(plan.purse, Math.floor(Math.max(0, sim.s.coin) / 25) * 25)} step={25} show={marks(plan.purse)} set={(purse) => set({ purse })} />
        </Term>
      </ul>
      <Tip
        plain
        tip={() => {
          const lines: Line[] = [];
          const n = danger(sim, lines);
          return <Sum title="Caravans robbed, in every hundred" lines={hundredths(lines)} total={num(Math.round(n * 100))} note={`One that’s robbed loses ${percent(B.ROBBED)} of everything it’s carrying. Guards cost ${B.GUARDS} marks, and nobody has robbed them yet.`} />;
        }}
      >
        <Tick on={plan.guards} set={(guards) => set({ guards })}>
          Guards, for {marks(B.GUARDS)}
        </Tick>
      </Tip>
      <Tip plain tip={`Goes again as soon as it’s home, once there’s ${percent(B.REPEAT_LOAD)} of the load in the stores, until you say otherwise.`}>
        <Tick on={plan.repeat} set={(repeat) => set({ repeat })}>
          Keep going, trip after trip
        </Tick>
      </Tip>
      {!empty && <Reckoning sim={sim} plan={plan} />}
      <Press
        main
        can={can.ok}
        sum={<Marks>{num(front)}</Marks>}
        go={() => {
          if (act({ t: 'send', yard: yard.id, plan }).ok) setUi({ trip: null });
        }}
      >
        Send them off
      </Press>
      <p class="soft">{can.ok ? `Up front, for ${listed(['the road', ...(plan.guards ? ['the guards'] : []), ...(plan.purse > 0 ? ['the purse'] : [])])}. The goods leave the stores now.` : can.why}</p>
    </>
  );
}

const Without = ({ children }: { children: ComponentChildren }) => (
  <>
    <p class="said">{children}</p>
    <button type="button" class="btn btn-plain" onClick={() => goTo('build', { group: 'trade', deed: 'yard' })}>
      Look at the plans
    </button>
  </>
);

function Caravans({ sim }: { sim: Sim }) {
  const yards = sim.s.buildings.filter((b) => b.what === 'yard' && open(b));
  const { rank } = BUILDINGS.yard;
  if (yards.length === 0) {
    const coming = sim.s.buildings.some((b) => b.what === 'yard');
    if (coming) return <Without>The caravan yard isn’t ready. The mule has been told.</Without>;
    return (
      <Without>
        What’s cheap here is dear somewhere, and {a('yard')} would take it there.{sim.s.rank < rank && ` It takes a ${lower(CHARTERS[rank]!.name)} to build one.`}
      </Without>
    );
  }
  const yard = yards.find((b) => b.id === ui.trip?.yard) ?? yards.find((b) => !outFrom(sim, b.id)) ?? yards[0]!;
  const out = outFrom(sim, yard.id);
  const waiting = yard.plan?.repeat && !out;
  return (
    <>
      {yards.length > 1 && (
        <Seg
          small
          label="Which yard"
          options={yards.map((b, i) => ({ id: String(b.id), name: `Yard ${i + 1}${outFrom(sim, b.id) ? ', out' : ''}` }))}
          value={String(yard.id)}
          set={(id) => {
            const b = yards.find((x) => String(x.id) === id)!;
            setUi({ trip: { yard: b.id, plan: b.plan ?? { town: 'ashby', load: {}, buy: {}, purse: 0, guards: false, repeat: false } } });
          }}
        />
      )}
      {waiting && (
        <p class="said">
          Waiting for enough to fill the carts, then off to {TOWNS[yard.plan!.town].name} with {bundle(yard.plan!.load)}.{' '}
          <button type="button" class="link" onClick={() => act({ t: 'stay', yard: yard.id })}>
            Keep it at home
          </button>
        </p>
      )}
      {out ? <Trip sim={sim} c={out} yard={yard} /> : <Planner sim={sim} yard={yard} />}
    </>
  );
}

export function Towns({ sim }: { sim: Sim }) {
  return (
    <>
      <Caravans sim={sim} />
      <Away name="What everything fetches in each town">{() => <Prices sim={sim} />}</Away>
    </>
  );
}
