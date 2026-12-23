/** The market: what's in the stores, what it would fetch, who's come to call, and what the guilds pay to stand there. */
import { goTo, setUi, ui } from '../../app/store';
import { B, GOODS, GOOD_LIST, GUILDS, GUILD_LIST, TOWNS, type GoodId, type GuildId } from '../../data';
import { GUILD_ART, TOWN_ART } from '../../render/art/cast';
import { Good } from '../../render/art/goods';
import {
  buyCost, buyable, canGive, canTake, dayOf, daysLeft, entries, hasSquare, homeSize, inDays, lasts, lower, num, percent, plural, priceOf, reserve, saleValue, short, space,
  stallRent, stallsOf, usualPrice, visitAsks, visitPays,
  type Line, type Order, type Sim, type Visit,
} from '../../sim';
import { Bust, Card, Meter, Seg, Stat, Stepper } from '../bits';
import { act } from '../control';
import { Lines, Spark } from '../Chart';
import { Icon } from '../Icon';
import { cents, dime, marks, signed, tenth } from '../say';
import { Sum, Tip } from '../Tip';
import { Towns } from './Towns';

const GUILD_BAND: Record<GuildId, string> = { victuallers: '#ecc46f', builders: '#d2a77c', drapers: '#b9a9dc', smiths: '#a9b9c4' };

const signedTenth = (n: number): string => signed(n, (x) => Math.round(x * 10) / 10);

/** Dear or cheap, in a word and an arrow, so it doesn't take a chart to tell. */
function dear(ratio: number): { word: string; way: 'up' | 'down' | null } {
  if (ratio >= 1.15) return { word: ratio >= 1.6 ? 'very dear' : 'dear', way: 'up' };
  if (ratio <= 0.87) return { word: ratio <= 0.6 ? 'very cheap' : 'cheap', way: 'down' };
  return { word: 'usual', way: null };
}

const LOTS = [
  { id: '1', name: '1' },
  { id: '10', name: '10' },
  { id: '50', name: '50' },
  { id: 'most', name: 'Most' },
] as const;
const lot = (): number => (ui.lot === 'most' ? Infinity : Number(ui.lot));
const Lots = () => (
  <div class="lots">
    <span>How many at a time</span>
    <Seg small label="How many at a time" options={LOTS} value={ui.lot} set={(id) => setUi({ lot: id })} />
  </div>
);

// ---------------------------------------------------------------------------------------------
// One good
// ---------------------------------------------------------------------------------------------

/** How a price that moves as you trade comes to what it comes to. */
function workings(each: number, n: number, sum: number, cut: number, how: string): Line[] {
  const gross = sum / (1 + cut);
  return [
    { text: `${num(n)} at ${cents(each)}`, add: each * n },
    { text: how, add: gross - each * n },
    { text: cut < 0 ? 'The merchants’ cut' : 'The merchants’ share', add: sum - gross },
  ];
}

function Deal({ sim, g }: { sim: Sim; g: GoodId }) {
  const { stock, coin } = sim.s;
  const each = priceOf(sim, 'home', g);
  const some = Math.max(1, Math.floor(Math.min(lot(), stock[g], canTake(sim, 'home', g))));
  const fits = Math.min(lot(), space(sim, g), canGive(sim, 'home', g));
  const more = Math.max(1, Math.floor(ui.lot === 'most' ? Math.min(fits, buyable(sim, 'home', g, Math.max(0, coin))) : fits));
  const [fetch, cost] = [saleValue(sim, 'home', g, some), buyCost(sim, 'home', g, more)];
  return (
    <div class="deal">
      <Tip plain tip={() => <Sum title={`Selling ${num(some)}`} lines={workings(each, some, fetch, -B.SPREAD, 'The price falls as they fill up')} total={marks(fetch)} note={`The next one would fetch ${cents(priceOf(sim, 'home', g, some))}.`} />}>
        <button type="button" class={`ticket ${stock[g] >= 1 ? 'can' : ''}`} onClick={() => act({ t: 'sell', good: g, qty: some })}>
          <b>Sell {num(some)}</b>
          <span class="amount">
            <i class="coin" aria-hidden="true" />+{tenth(fetch)}
            <span class="sr"> marks</span>
          </span>
        </button>
      </Tip>
      <Tip plain tip={() => <Sum title={`Buying ${num(more)}`} lines={workings(each, more, cost, B.SPREAD, 'The price climbs as they run low')} total={marks(cost)} note={`The next one would cost ${cents(priceOf(sim, 'home', g, -more))}.`} />}>
        <button type="button" class={`ticket ${coin >= cost && fits >= 1 ? 'can' : ''}`} onClick={() => act({ t: 'buy', good: g, qty: more })}>
          <b>Buy {num(more)}</b>
          <span class="amount">
            <i class="coin" aria-hidden="true" />−{tenth(cost)}
            <span class="sr"> marks</span>
          </span>
        </button>
      </Tip>
    </div>
  );
}

/** What the storekeeper does at noon without being asked. */
function Standing({ sim, g }: { sim: Sim; g: GoodId }) {
  const o: Order = sim.s.orders[g] ?? { keep: Math.max(10, Math.round(reserve(sim, g) / 5) * 5), sell: false, buy: false };
  const set = (patch: Partial<Order>): void => void act({ t: 'order', good: g, order: { ...o, ...patch } });
  const usual = usualPrice('home', g);
  const on = o.sell || o.buy;
  return (
    <div class="standing">
      <h4>Standing order</h4>
      <Stepper label={`${GOODS[g].name} to keep`} value={o.keep} min={0} max={Math.max(o.keep, sim.plan.room)} step={GOODS[g].price >= 15 ? 1 : 5} show={`Keep ${num(o.keep)}`} set={(keep) => set({ keep, ...(on ? {} : { sell: true }) })} />
      <span class="standing-does">
        <button type="button" class={`chip ${o.sell ? 'on' : ''}`} aria-pressed={o.sell} onClick={() => set({ sell: !o.sell })}>
          <Icon name={o.sell ? 'check' : 'box'} size={13} /> Sell the rest
        </button>
        <button type="button" class={`chip ${o.buy ? 'on' : ''}`} aria-pressed={o.buy} onClick={() => set({ buy: !o.buy })}>
          <Icon name={o.buy ? 'check' : 'box'} size={13} /> Buy up to it
        </button>
      </span>
      <small class="soft">
        {on
          ? `Every noon: ${[o.sell && `sells what’s over ${num(o.keep)} while the next one fetches ${cents(usual * B.ORDER_SELL)} or more`, o.buy && `buys up to ${num(o.keep)} while it costs ${cents(usual * B.ORDER_BUY)} or less`].filter(Boolean).join(', and ')}.`
          : 'The storekeeper can see to this every noon, and won’t do anything silly about the price.'}
      </small>
    </div>
  );
}

/** Everything about a good, under its line in the list. */
function Papers({ sim, g }: { sim: Sim; g: GoodId }) {
  const price = priceOf(sim, 'home', g);
  const usual = usualPrice('home', g);
  const today = dayOf(sim.s.tick);
  return (
    <div class="papers">
      <p class="soft">{GOODS[g].text}</p>
      <Lines
        label={`Price of ${lower(GOODS[g].name)} at your market`}
        stamp={`${g} ${today} ${cents(price)}`}
        series={[{ name: 'here', past: sim.s.prices.home[g], now: price }]}
        mark={{ name: 'is usual', at: usual }}
        days={B.DAYS * 4}
        today={today}
        show={cents}
      />
      <Deal sim={sim} g={g} />
      <Standing sim={sim} g={g} />
    </div>
  );
}

function Ware({ sim, g }: { sim: Sim; g: GoodId }) {
  const { stock, pace, orders, prices } = sim.s;
  const { name } = GOODS[g];
  const on = ui.good === g;
  const [price, usual] = [priceOf(sim, 'home', g), usualPrice('home', g)];
  const { word, way } = dear(price / usual);
  const p = pace[g];
  const spare = p.made - p.used;
  const left = lasts(sim, g);
  const out = short(sim).includes(g);
  const full = space(sim, g) < 1;
  const flip = (): void => setUi({ good: on ? null : g });
  return (
    <li class={`ware ${on ? 'on' : ''}`}>
      {/* A click anywhere on the line will do. A tap might be asking what a figure means. */}
      <div class="ware-line" onClick={(e) => (e as unknown as PointerEvent).pointerType === 'mouse' && !(e.target as Element).closest('button') && flip()}>
        <button type="button" class="ware-open" aria-expanded={on} onClick={flip}>
          <Good id={g} size={32} />
          <span>
            <b>{name}</b>
            {orders[g] && (
              <small>
                <Icon name="clock" size={11} /> Keep {num(orders[g].keep)}
              </small>
            )}
          </span>
        </button>
        <Tip
          class="ware-stock"
          tip={() => (
            <>
              <h4>
                {tenth(stock[g])} {lower(name)} in the stores
              </h4>
              <p>There’s room for {num(sim.plan.room)} of each good.{full ? ' It’s full, so nobody can make any more.' : ''}</p>
              <p>{left === Infinity ? 'At this rate it won’t run out.' : `At this rate it lasts ${plural(Math.floor(left), 'more day')}.`}</p>
            </>
          )}
        >
          <b>{num(Math.floor(stock[g]))}</b>
          <Meter value={stock[g]} max={sim.plan.room} label={`${name} in the stores`} tone={out || left < 5 ? 'low' : ''} />
          <small class={out || full || left < 5 ? 'wont' : ''}>{out ? 'None left' : full ? 'Full' : left < 100 ? plural(Math.floor(left), 'day') : `of ${num(sim.plan.room)}`}</small>
        </Tip>
        <Tip
          class="ware-pace"
          tip={() => (
            <Sum
              title={`${name}, a day`}
              lines={[
                { text: 'Made', add: p.made },
                { text: 'Used', add: -p.used },
                { text: 'Bought', add: p.bought },
                { text: 'Sold', add: -p.sold },
              ].filter((l) => Math.abs(l.add) >= 0.05)}
              total={signedTenth(spare + p.bought - p.sold)}
              note="Averaged over the last few days. The figure in the list is what’s made less what’s used."
            />
          )}
        >
          <b>{signedTenth(spare)}</b>
          <small>a day</small>
        </Tip>
        <Spark past={prices.home[g]} now={price} usual={usual} stamp={`${dayOf(sim.s.tick)} ${cents(price)}`} />
        <Tip
          class="ware-price"
          tip={() => {
            const t = sim.s.markets.home[g];
            const before = prices.home[g].at(-7);
            return (
              <>
                <h4>
                  {name}: {cents(price)}
                </h4>
                <p>
                  Usually {cents(usual)}.{before !== undefined && ` A week ago it was ${cents(before)}.`}
                </p>
                <p>
                  Merchants pay {Math.round(B.SPREAD * 100)}% less than that and ask {Math.round(B.SPREAD * 100)}% more. They have {num(Math.round(t.s))} in hand, and like to have {num(Math.round(t.f * B.COVER))}.
                </p>
              </>
            );
          }}
        >
          <b>{dime(price)}</b>
          <small>
            {way && <Icon name={way} size={10} />}
            {word}
          </small>
        </Tip>
      </div>
      {on && <Papers sim={sim} g={g} />}
    </li>
  );
}

/** A guild, how many stalls it has, and everything it deals in. */
function Guild({ sim, id }: { sim: Sim; id: GuildId }) {
  const { stalls } = sim.s;
  const has = stallsOf(sim, id);
  const free = stalls.indexOf(null);
  const square = hasSquare(sim);
  return (
    <section class="guild" style={{ '--c': GUILD_BAND[id] }} aria-label={GUILDS[id].name}>
      <header>
        <Bust art={GUILD_ART[id]} size={42} tint={GUILD_BAND[id]} />
        <h4>{GUILDS[id].name}</h4>
        {square ? (
          <>
            <Tip tip={`Each stall brings ${percent(B.STALL)} more trade in ${lower(GUILDS[id].text)} It pays you ${marks(stallRent(sim))} a day. You have ${plural(stalls.length, 'stall')} to let in all.`}>Stalls</Tip>
            <Stepper
              label={`Stalls for the ${lower(GUILDS[id].name)}`}
              value={has}
              min={0}
              max={free === -1 ? has : has + 1}
              set={(n) => (n > has ? act({ t: 'stall', n: free, guild: id }) : act({ t: 'stall', n: stalls.lastIndexOf(id), guild: null }))}
            />
          </>
        ) : (
          <small>{GUILDS[id].text}</small>
        )}
      </header>
      <ul>
        {GOOD_LIST.filter((g) => g.guild === id).map((g) => (
          <Ware key={g.id} sim={sim} g={g.id} />
        ))}
      </ul>
    </section>
  );
}

function Wares({ sim }: { sim: Sim }) {
  const { stalls } = sim.s;
  const let_ = stalls.filter(Boolean).length;
  return (
    <Card title="Goods" badge="trade" aside={hasSquare(sim) ? `${num(let_)} of ${plural(stalls.length, 'stall')} let` : 'No market square'} class="wares">
      {!hasSquare(sim) && (
        <p class="said">
          Without a square the merchants trade off the back of a cart, and take less than half as much.{' '}
          <button type="button" class="link" onClick={() => goTo('build', { group: 'trade' })}>
            Build one
          </button>{' '}
          to let stalls and bring in caravans.
        </p>
      )}
      <Lots />
      {GUILD_LIST.map((x) => (
        <Guild key={x.id} sim={sim} id={x.id} />
      ))}
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------
// Whoever's in the square
// ---------------------------------------------------------------------------------------------

function Caller({ sim, v }: { sim: Sim; v: Visit }) {
  const { stock, coin } = sim.s;
  const town = TOWNS[v.town];
  const wares = entries(v.wares).filter(([, n]) => n >= 1);
  const better = GOOD_LIST.map((x) => x.id)
    .filter((g) => stock[g] >= 1 && !v.wares[g])
    .map((g) => ({ g, theirs: visitPays(sim, v, g, 1), ours: saleValue(sim, 'home', g, 1) }))
    .filter((x) => x.theirs > x.ours)
    .sort((a, b) => b.theirs / b.ours - a.theirs / a.ours);
  const spare = (g: GoodId): number => v.room / GOODS[g].loads;
  return (
    <Card title={`Callers from ${town.name}`} badge="wagon" aside={`${inDays(sim, v.until)} left`}>
      <div class="caller-top">
        <Bust art={TOWN_ART[v.town]} size={72} tint="#8cc7c0" />
        <p>
          They trade with you direct, at what things fetch at home{' '}
          <Tip tip={`They charge ${percent(B.VISIT.carriage)} on the price at ${town.name} for bringing something, and take ${percent(B.VISIT.carriage)} off it for carrying something back.`}>and a bit for the journey</Tip>. There’s room on the carts for{' '}
          <Tip tip="A load is a sack of grain or a bolt of cloth. Timber and ore take two for each, and stone takes three.">{plural(Math.floor(v.room), 'more load')}</Tip>.
        </p>
      </div>
      <Lots />
      {wares.length > 0 && <h4>What they’ve brought</h4>}
      <ul class="bargains">
        {wares.map(([g, n]) => {
          const most = Math.max(1, Math.floor(Math.min(lot(), n, space(sim, g))));
          const cost = visitAsks(sim, v, g, most);
          return (
            <li key={g}>
              <Good id={g} size={32} />
              <span>
                <b>{GOODS[g].name}</b> <span class="soft small">{num(n)} to sell</span>
                <small>
                  <b>{cents(visitAsks(sim, v, g, 1))}</b> from them, {cents(buyCost(sim, 'home', g, 1))} here
                </small>
              </span>
              <button type="button" class={`ticket ${coin >= cost && space(sim, g) >= 1 ? 'can' : ''}`} onClick={() => act({ t: 'buyVisit', good: g, qty: most })}>
                <b>Buy {num(most)}</b>
                <span class="amount">
                  <i class="coin" aria-hidden="true" />−{tenth(cost)}
                  <span class="sr"> marks</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <h4>What they’d pay you more for</h4>
      {better.length === 0 && <p class="soft">Nothing you have. Your own merchants pay as much, and don’t need feeding.</p>}
      <ul class="bargains">
        {better.map(({ g, theirs, ours }) => {
          const most = Math.max(1, Math.floor(Math.min(lot(), stock[g], spare(g), canTake(sim, v.town, g))));
          return (
            <li key={g}>
              <Good id={g} size={32} />
              <span>
                <b>{GOODS[g].name}</b> <span class="soft small">{num(Math.floor(stock[g]))} in the stores</span>
                <small>
                  <b>{cents(theirs)}</b> to them, {cents(ours)} here
                </small>
              </span>
              <button type="button" class={`ticket ${spare(g) >= 1 ? 'can' : ''}`} onClick={() => act({ t: 'sellVisit', good: g, qty: most })}>
                <b>Sell {num(most)}</b>
                <span class="amount">
                  <i class="coin" aria-hidden="true" />+{tenth(visitPays(sim, v, g, most))}
                  <span class="sr"> marks</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------
// Your cut
// ---------------------------------------------------------------------------------------------

function Cut({ sim }: { sim: Sim }) {
  const { policy, ledger, stalls, visit, nextVisit } = sim.s;
  const { TOLL, TARIFF } = B;
  const square = hasSquare(sim);
  const rent = square ? stallRent(sim) * stalls.filter(Boolean).length : 0;
  const lines: Line[] = [];
  const size = homeSize(sim, lines);
  return (
    <Card title="Your cut" badge="coin">
      <div class="figures">
        <Stat badge="trade" name="size of the market" tip={() => <Sum title="How much trade there is" lines={lines} places={2} total={`${cents(size)}`} note="1 is a small town. A bigger market takes more before its price moves, and pays more toll." />}>
          {cents(size)}
        </Stat>
        <Stat badge="tent" name="a day from stalls" tip={`${plural(stalls.filter(Boolean).length, 'stall')} let, at ${marks(stallRent(sim))} a day each.`}>
          {tenth(rent)}
        </Stat>
        {square && !visit && (
          <Stat badge="wagon" name="until a caravan calls" tip="Roughly. They come less often in winter, and less often the more you charge them.">
            {plural(Math.max(1, daysLeft(sim, nextVisit)), 'day')}
          </Stat>
        )}
      </div>
      <div class="terms">
        <Tip tip={`Your share of everything the merchants sell. Each 1% also puts ${TOLL.bite}% of the trade off coming.`}>Toll</Tip>
        <Stepper label="Toll" value={policy.toll} min={TOLL.min} max={TOLL.max} step={TOLL.step} show={percent(policy.toll)} set={(n) => act({ t: 'policy', set: { toll: n } })} />
        <small>{marks(ledger.yesterday.toll ?? 0)} yesterday</small>
        <Tip tip={`Your share of what visiting caravans trade with your merchants. Each 1% also makes them ${TARIFF.bite}% longer in coming.`}>Tariff</Tip>
        <Stepper label="Tariff" value={policy.tariff} min={TARIFF.min} max={TARIFF.max} step={TARIFF.step} show={percent(policy.tariff)} set={(n) => act({ t: 'policy', set: { tariff: n } })} />
        <small>{marks(ledger.season.tariff ?? 0)} this season</small>
      </div>
    </Card>
  );
}

/** What the market is doing that's worth getting up for. */
export function news(sim: Sim): string {
  const { visit } = sim.s;
  if (visit) return `Callers from ${TOWNS[visit.town].name}, leaving in ${inDays(sim, visit.until)}`;
  const by = GOOD_LIST.map(({ id, name }) => ({ name, ratio: priceOf(sim, 'home', id) / usualPrice('home', id) })).sort((x, y) => y.ratio - x.ratio);
  const [top, last] = [by[0]!, by.at(-1)!];
  // "Tools are dear", but "cloth is".
  const say = ({ name, ratio }: typeof top): string => `${name} ${name.endsWith('s') ? 'are' : 'is'} ${dear(ratio).word}`;
  const said = [...(top.ratio >= 1.15 ? [say(top)] : []), ...(last.ratio <= 0.87 ? [say(last)] : [])];
  return said.length ? said.map((x, i) => (i ? lower(x) : x)).join(', ') : 'Nothing is dear and nothing is cheap';
}

export function Trade({ sim }: { sim: Sim }) {
  const { visit } = sim.s;
  return (
    <>
      <Seg
        label="Show"
        options={[
          { id: 'market', name: 'Market', dot: visit !== null && ui.trade !== 'market' },
          { id: 'towns', name: 'Towns and caravans' },
        ]}
        value={ui.trade}
        set={(trade) => setUi({ trade })}
      />
      {ui.trade === 'towns' ? (
        <Towns sim={sim} />
      ) : (
        <>
          {visit && <Caller sim={sim} v={visit} />}
          <Wares sim={sim} />
          <Cut sim={sim} />
        </>
      )}
    </>
  );
}
