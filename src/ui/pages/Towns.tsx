/** Prices up the road, the carts on it, and what to put on the next ones. */
import type { ComponentChildren } from 'preact';
import { goTo, notice, setUi, ui } from '../../app/store';
import { B, BUILDINGS, CHARTERS, GOODS, GOOD_LIST, TOWNS, TOWN_LIST, type Bundle, type GoodId, type TownId } from '../../data';
import { Badge } from '../../render/art/Badge';
import { Good } from '../../render/art/goods';
import { Carts, Road, TownPicture } from '../../render/towns';
import {
  buyCost, canSend, cartRoom, clamp, danger, duty, entries, inDays, listed, loadsOf, lower, num, open, outFrom, percent, plural, priceOf, quote, roadCost, roadDays, saleValue, shut,
  suggest, usualPrice,
  type Building, type Caravan, type Line, type Sim, type TripPlan,
} from '../../sim';
import { Card, Goods, Meter, Seg, Stat, Stepper } from '../bits';
import { act } from '../control';
import { Icon } from '../Icon';
import { a, bundle, cents, dime, marks, signed } from '../say';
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
    <Card title="Prices up the road" badge="map" class="prices-card">
      <table class="prices">
        <thead>
          <tr>
            <th scope="col">
              <span class="sr">Good</span>
            </th>
            <th scope="col">
              <Badge name="trade" size={32} />
              Here
            </th>
            {TOWN_LIST.map((t) => (
              <th key={t.id} scope="col">
                <TownPicture id={t.id} />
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
    </Card>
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
        . {c.guards ? 'It has guards.' : ''}
      </p>
      {yard?.plan?.repeat && (
        <p class="small">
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
        <b>{t.name}</b>
        <small class={shut(sim, t.id) ? 'wont' : ''}>{shut(sim, t.id) ? 'Gates shut' : `${days(roadDays(sim, t.id))} away`}</small>
      </button>
    ))}
  </div>
);

/** What goes, what comes back, and what each is worth at either end. */
function Manifest({ sim, yard, plan, set }: { sim: Sim; yard: Building; plan: TripPlan; set: (patch: Partial<TripPlan>) => void }) {
  const room = cartRoom(yard);
  const { town } = plan;
  const lists = { load: room - loadsOf(plan.load), buy: room - loadsOf(plan.buy) };
  const Qty = ({ side, g, most, label }: { side: 'load' | 'buy'; g: GoodId; most: number; label: string }) => {
    const n = plan[side][g] ?? 0;
    const max = Math.max(n, Math.floor(Math.min(most, n + lists[side] / GOODS[g].loads)));
    if (max === 0) return <span class="soft none">–</span>;
    const put = (to: number): void => {
      const next: Bundle = { ...plan[side], [g]: Math.floor(to) };
      if (to < 1) delete next[g];
      set({ [side]: next });
    };
    return <Stepper label={label} value={n} min={0} max={max} step={step(g)} set={put} />;
  };
  return (
    <div class="manifest">
      <div class="manifest-head" aria-hidden="true">
        <span />
        <b>Take</b>
        <b>Bring back</b>
      </div>
      <ul>
        {GOOD_LIST.map(({ id: g, name }) => {
          const way = worth(sim, town, g);
          return (
            <li key={g} class={way ?? ''}>
              <Good id={g} size={28} />
              <span>
                <b>{name}</b>
                <Tip tip={`${cents(priceOf(sim, 'home', g))} here, and ${cents(priceOf(sim, town, g))} in ${TOWNS[town].name}, where it’s usually ${cents(usualPrice(town, g))}. Both move as you trade.`}>
                  <small>
                    {way && <Icon name={way === 'take' ? 'up' : 'down'} size={9} />}
                    {dime(priceOf(sim, 'home', g))}&nbsp;here, {dime(priceOf(sim, town, g))}&nbsp;there
                  </small>
                </Tip>
              </span>
              <Qty side="load" g={g} most={sim.s.stock[g]} label={`${name} to take`} />
              <Qty side="buy" g={g} most={Infinity} label={`${name} to bring back`} />
            </li>
          );
        })}
      </ul>
      <div class="carts">
        <Tip tip={`The carts hold ${room} loads each way. Timber and ore take two for each, and stone takes three.`}>
          {num(loadsOf(plan.load))} of {room} loads out, {num(loadsOf(plan.buy))} back
        </Tip>
        <Meter value={loadsOf(plan.load)} max={room} label="How full the carts are going out" />
      </div>
    </div>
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
    <div class="figures reckoning">
      <Stat name="into the treasury" tip={() => <Sum title="At today’s prices" lines={lines} total={signed(q.coin)} note="The road takes days, and prices don’t wait. This is a guess." />}>
        {signed(q.coin)}
      </Stat>
      <Stat
        name={q.profit < 0 ? 'worse off' : 'better off'}
        tone={q.profit < 0 ? 'worse' : ''}
        tip={() => (
          <Sum
            title="Against staying at home"
            lines={[{ text: 'Into the treasury', add: q.coin }, { text: entries(back).length ? 'What it brings back, less what the load would fetch here' : 'What the load would fetch here', add: here }]}
            total={signed(q.profit)}
            note="All of it at your own market’s prices today."
          />
        )}
      >
        {num(Math.round(Math.abs(q.profit)))}
      </Stat>
      <Stat name="there and back" tip={`${TOWNS[plan.town].name} is ${days(TOWNS[plan.town].days)} away on a good road. Winter makes everywhere further.`}>
        {days(q.days)}
      </Stat>
    </div>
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
      <p class="soft">
        {TOWNS[plan.town].text} They take{' '}
        <Tip tip={`${percent(B.DUTY)} for strangers. It falls as they get to know you, a point for every ${B.GOODWILL_MARKS} marks of trade. You have ${num(Math.floor(sim.s.goodwill[plan.town]))} points there, out of 100.`}>
          {percent(duty(sim, plan.town))} duty
        </Tip>{' '}
        on what you sell.
      </p>
      <div class="loading">
        <button type="button" class="btn btn-plain" onClick={load}>
          Load it for me
        </button>
        {!empty && (
          <button type="button" class="btn btn-plain" onClick={() => set({ load: {}, buy: {} })}>
            Unload
          </button>
        )}
      </div>
      <Manifest sim={sim} yard={yard} plan={plan} set={set} />
      <div class="terms trip-terms">
        <Tip tip="Money for buying things with, on top of whatever the load fetches. They bring back what they don’t spend.">Purse</Tip>
        <Stepper label="Marks to send along" value={plan.purse} min={0} max={Math.max(plan.purse, Math.floor(Math.max(0, sim.s.coin) / 25) * 25)} step={25} show={marks(plan.purse)} set={(purse) => set({ purse })} />
        <span class="standing-does">
          <Tip plain tip={`${B.GUARDS} marks. Without them there’s a ${percent(danger(sim))} chance of losing ${percent(B.ROBBED)} of everything on the way.`}>
            <button type="button" class={`chip ${plan.guards ? 'on' : ''}`} aria-pressed={plan.guards} onClick={() => set({ guards: !plan.guards })}>
              <Icon name={plan.guards ? 'check' : 'box'} size={13} /> Guards
            </button>
          </Tip>
          <Tip plain tip={`Goes again as soon as it’s home, once there’s ${percent(B.REPEAT_LOAD)} of the load in the stores, until you say otherwise.`}>
            <button type="button" class={`chip ${plan.repeat ? 'on' : ''}`} aria-pressed={plan.repeat} onClick={() => set({ repeat: !plan.repeat })}>
              <Icon name={plan.repeat ? 'check' : 'box'} size={13} /> Keep going
            </button>
          </Tip>
        </span>
      </div>
      {!empty && <Reckoning sim={sim} plan={plan} />}
      <div class="pay">
        <button
          type="button"
          class={`ticket ${can.ok ? 'can' : ''}`}
          onClick={() => {
            if (act({ t: 'send', yard: yard.id, plan }).ok) setUi({ trip: null });
          }}
        >
          <span class="amount">
            <i class="coin" aria-hidden="true" />
            {num(front)}
            <span class="sr"> marks up front</span>
          </span>
          <b>Send them off</b>
        </button>
        <small class={can.ok ? '' : 'wont'}>{can.ok ? `Up front, for ${listed(['the road', ...(plan.guards ? ['the guards'] : []), ...(plan.purse > 0 ? ['the purse'] : [])])}. The goods leave the stores now.` : can.why}</small>
      </div>
    </>
  );
}

const Without = ({ children }: { children: ComponentChildren }) => (
  <Card title="Caravans" badge="wagon">
    <p>{children}</p>
    <button type="button" class="btn btn-plain" onClick={() => goTo('build', { group: 'trade' })}>
      Look at the plans
    </button>
  </Card>
);

function Caravans({ sim }: { sim: Sim }) {
  const yards = sim.s.buildings.filter((b) => b.what === 'yard' && open(b));
  const { rank } = BUILDINGS.yard;
  if (yards.length === 0) {
    const coming = sim.s.buildings.some((b) => b.what === 'yard');
    if (coming) return <Without>The caravan yard isn’t ready. The mule has been told.</Without>;
    return (
      <Without>
        What’s cheap here is dear somewhere, and {a('yard')} would take it there. {sim.s.rank < rank ? `It takes a ${lower(CHARTERS[rank]!.name)} to build one.` : ''}
      </Without>
    );
  }
  const yard = yards.find((b) => b.id === ui.trip?.yard) ?? yards.find((b) => !outFrom(sim, b.id)) ?? yards[0]!;
  const out = outFrom(sim, yard.id);
  const waiting = yard.plan?.repeat && !out;
  return (
    <Card title="Caravans" badge="wagon" aside={`${num(sim.s.caravans.length)} of ${num(yards.length)} out`}>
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
    </Card>
  );
}

export function Towns({ sim }: { sim: Sim }) {
  return (
    <>
      <Caravans sim={sim} />
      <Prices sim={sim} />
    </>
  );
}
