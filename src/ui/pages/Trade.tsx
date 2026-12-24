/** The market: what's in the stores and what it would fetch, who's come to call, and what the guilds pay to stand there. */
import { goTo, setUi, ui } from '../../app/store';
import { B, GOODS, GOOD_LIST, GUILDS, GUILD_LIST, TOWNS, type GoodId, type GuildId } from '../../data';
import { GUILD_ART, TOWN_ART } from '../../render/art/cast';
import { Good } from '../../render/art/goods';
import {
  buyCost, buyable, canGive, canTake, dayOf, daysLeft, entries, hasSquare, homeSize, inDays, lasts, listed, lower, num, percent, plural, priceOf, reserve, saleValue, short, space,
  spread, stallRent, stallsOf, usualPrice, visitAsks, visitPays,
  type Line, type Order, type Sim, type Visit,
} from '../../sim';
import { Bust, Fact, Fold, Marks, Meter, Press, Seg, Stepper, Term, Tick } from '../bits';
import { act } from '../control';
import { Lines } from '../Chart';
import { Icon } from '../Icon';
import { cents, dime, marks, signed, tenth } from '../say';
import { Sum, Tip } from '../Tip';
import { Towns } from './Towns';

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
    <Seg small label="How many at a time" options={LOTS} value={ui.lot} set={(lot) => setUi({ lot })} />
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
      <Tip plain tip={() => <Sum title={`Selling ${num(some)}`} lines={workings(each, some, fetch, -spread(sim, 'home'), 'The price falls as they fill up')} total={marks(fetch)} note={`The next one would fetch ${cents(priceOf(sim, 'home', g, some))}.`} />}>
        <Press can={stock[g] >= 1} sum={<Marks>+{tenth(fetch)}</Marks>} go={() => act({ t: 'sell', good: g, qty: some })}>
          Sell {num(some)}
        </Press>
      </Tip>
      <Tip plain tip={() => <Sum title={`Buying ${num(more)}`} lines={workings(each, more, cost, spread(sim, 'home'), 'The price climbs as they run low')} total={marks(cost)} note={`The next one would cost ${cents(priceOf(sim, 'home', g, -more))}.`} />}>
        <Press can={coin >= cost && fits >= 1} sum={<Marks>−{tenth(cost)}</Marks>} go={() => act({ t: 'buy', good: g, qty: more })}>
          Buy {num(more)}
        </Press>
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
      <div class="lots">
        <h4>Leave instructions</h4>
        <Stepper label={`${GOODS[g].name} to keep`} value={o.keep} min={0} max={Math.max(o.keep, sim.plan.room)} step={GOODS[g].price >= 15 ? 1 : 5} show={`Keep ${num(o.keep)}`} set={(keep) => set({ keep, ...(on ? {} : { sell: true }) })} />
      </div>
      <Tick on={o.sell} set={(sell) => set({ sell })}>
        Sell the rest
      </Tick>
      <Tick on={o.buy} set={(buy) => set({ buy })}>
        Buy up to it
      </Tick>
      <p class="soft">
        {on
          ? `Every noon the storekeeper ${[o.sell && `sells what’s over ${num(o.keep)} while the next one fetches ${cents(usual * B.ORDER_SELL)} or more`, o.buy && `buys up to ${num(o.keep)} while it costs ${cents(usual * B.ORDER_BUY)} or less`].filter(Boolean).join(', and ')}.`
          : 'The storekeeper can see to this every noon, and won’t do anything silly about the price.'}
      </p>
    </div>
  );
}

const inStores = (sim: Sim, g: GoodId) => () => {
  const left = lasts(sim, g);
  return (
    <>
      <h4>
        {tenth(sim.s.stock[g])} {lower(GOODS[g].name)} in the stores
      </h4>
      <p>There’s room for {num(sim.plan.room)} of each good.{space(sim, g) < 1 && ' It’s full, so nobody can make any more.'}</p>
      <p>{left === Infinity ? 'At this rate it won’t run out.' : `At this rate it lasts ${plural(Math.floor(left), 'more day')}.`}</p>
    </>
  );
};

const atMarket = (sim: Sim, g: GoodId) => () => {
  const [price, before, t] = [priceOf(sim, 'home', g), sim.s.prices.home[g].at(-7), sim.s.markets.home[g]];
  const why: Line[] = [];
  const cut = spread(sim, 'home', why);
  return (
    <>
      <h4>
        {GOODS[g].name}: {cents(price)}
      </h4>
      <p>
        Usually {cents(usualPrice('home', g))}.{before !== undefined && ` A week ago it was ${cents(before)}.`}
      </p>
      <p>
        Merchants pay {tenth(cut * 100)}% less than that and ask {tenth(cut * 100)}% more{why.length > 0 && `, thanks to ${listed(why.map((l) => l.text))}`}. They have {num(Math.round(t.s))} in hand, and like to have {num(Math.round(t.f * B.COVER))}.
      </p>
    </>
  );
};

/** Everything about a good, under its line in the list. */
function Papers({ sim, g }: { sim: Sim; g: GoodId }) {
  const price = priceOf(sim, 'home', g);
  const usual = usualPrice('home', g);
  const today = dayOf(sim.s.tick);
  const p = sim.s.pace[g];
  return (
    <>
      <Lots />
      <Deal sim={sim} g={g} />
      <Standing sim={sim} g={g} />
      <Lines
        label={`Price of ${lower(GOODS[g].name)} at your market`}
        stamp={`${g} ${today} ${cents(price)}`}
        series={[{ name: 'here', past: sim.s.prices.home[g], now: price }]}
        mark={{ name: 'is usual', at: usual }}
        days={B.DAYS * 4}
        today={today}
        show={cents}
      />
      <dl class="facts">
        <Fact name="Room for" tip={inStores(sim, g)}>
          {num(Math.floor(space(sim, g)))} more
        </Fact>
        <Fact
          name="Each day"
          tip={() => (
            <Sum
              title={`${GOODS[g].name}, a day`}
              lines={[
                { text: 'Made', add: p.made },
                { text: 'Used', add: -p.used },
                { text: 'Bought', add: p.bought },
                { text: 'Sold', add: -p.sold },
              ].filter((l) => Math.abs(l.add) >= 0.05)}
              total={signedTenth(p.made - p.used + p.bought - p.sold)}
              note="Averaged over the last few days."
            />
          )}
        >
          {signedTenth(p.made - p.used)}
        </Fact>
        <Fact name="Merchants have" tip={atMarket(sim, g)}>
          {num(Math.round(sim.s.markets.home[g].s))}
        </Fact>
      </dl>
      <p class="soft">{GOODS[g].text}</p>
    </>
  );
}

/** One good: what it is, how much there is, and what it fetches. Anything else is only said when there's something to say. */
function Ware({ sim, g }: { sim: Sim; g: GoodId }) {
  const { stock } = sim.s;
  const on = ui.good === g;
  const price = priceOf(sim, 'home', g);
  const { word, way } = dear(price / usualPrice('home', g));
  const left = lasts(sim, g);
  const out = short(sim).includes(g);
  const low = out || left < 5;
  const note = out ? 'None left' : space(sim, g) < 1 ? 'Full' : left < 1 ? 'Gone by tomorrow' : low ? `${plural(Math.floor(left), 'day')} left` : null;
  return (
    <Fold
      class="ware"
      open={on}
      flip={() => setUi({ good: on ? null : g })}
      picture={<Good id={g} size={32} />}
      name={GOODS[g].name}
      under={note && <span class="wont">{note}</span>}
      end={
        <>
          <Tip plain class="ware-stock" tip={inStores(sim, g)}>
            {num(Math.floor(stock[g]))}
            <Meter value={stock[g]} max={sim.plan.room} label="How full the stores are" tone={low ? 'low' : ''} />
          </Tip>
          <Tip plain class="ware-price" tip={atMarket(sim, g)}>
            <b>{dime(price)}</b>
            {way && (
              <small>
                <Icon name={way} size={9} /> {word}
              </small>
            )}
          </Tip>
        </>
      }
    >
      <Papers sim={sim} g={g} />
    </Fold>
  );
}

const Market = ({ sim }: { sim: Sim }) => (
  <>
    <p class="said">Press a good to buy it, sell it or leave instructions. There’s room for {num(sim.plan.room)} of each.</p>
    {GUILD_LIST.map((x) => (
      <section key={x.id} class="guild" aria-label={x.name}>
        <h4>{x.name}</h4>
        <ul class="list">
          {GOOD_LIST.filter((g) => g.guild === x.id).map((g) => (
            <Ware key={g.id} sim={sim} g={g.id} />
          ))}
        </ul>
      </section>
    ))}
  </>
);

// ---------------------------------------------------------------------------------------------
// Whoever's in the square
// ---------------------------------------------------------------------------------------------

function Callers({ sim, v }: { sim: Sim; v: Visit }) {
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
    <>
      <div class="says">
        <Bust art={TOWN_ART[v.town]} size={60} />
        <p>
          They’re here for {inDays(sim, v.until)}, and trade at what things fetch in {town.name}{' '}
          <Tip tip={`They charge ${percent(B.VISIT.carriage)} on the price at ${town.name} for bringing something, and take ${percent(B.VISIT.carriage)} off it for carrying something back.`}>and a bit for the journey</Tip>. There’s room on the carts for{' '}
          <Tip tip="A load is a sack of grain or a bolt of cloth. Timber and ore take two for each, and stone takes three.">{plural(Math.floor(v.room), 'more load')}</Tip>.
        </p>
      </div>
      <Lots />
      {wares.length > 0 && <h4>What they’ve brought</h4>}
      <ul class="list bargains">
        {wares.map(([g, n]) => {
          const most = Math.max(1, Math.floor(Math.min(lot(), n, space(sim, g))));
          const cost = visitAsks(sim, v, g, most);
          return (
            <li key={g}>
              <Good id={g} size={32} />
              <span>
                <b>
                  {num(n)} {lower(GOODS[g].name)}
                </b>
                <small>
                  {cents(visitAsks(sim, v, g, 1))} each, or {cents(buyCost(sim, 'home', g, 1))} here
                </small>
              </span>
              <Press can={coin >= cost && space(sim, g) >= 1} sum={<Marks>−{tenth(cost)}</Marks>} go={() => act({ t: 'buyVisit', good: g, qty: most })}>
                Buy {num(most)}
              </Press>
            </li>
          );
        })}
      </ul>
      <h4>What they’d pay you more for</h4>
      {better.length === 0 && <p class="soft">Nothing you have. Your own merchants pay as much, and don’t need feeding.</p>}
      <ul class="list bargains">
        {better.map(({ g, theirs, ours }) => {
          const most = Math.max(1, Math.floor(Math.min(lot(), stock[g], spare(g), canTake(sim, v.town, g))));
          return (
            <li key={g}>
              <Good id={g} size={32} />
              <span>
                <b>
                  {num(Math.floor(stock[g]))} {lower(GOODS[g].name)}
                </b>
                <small>
                  {cents(theirs)} each, or {cents(ours)} here
                </small>
              </span>
              <Press can={spare(g) >= 1} sum={<Marks>+{tenth(visitPays(sim, v, g, most))}</Marks>} go={() => act({ t: 'sellVisit', good: g, qty: most })}>
                Sell {num(most)}
              </Press>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Stalls, and your cut
// ---------------------------------------------------------------------------------------------

/** Who has the stalls, one guild to a line. */
function Guild({ sim, id }: { sim: Sim; id: GuildId }) {
  const { stalls } = sim.s;
  const has = stallsOf(sim, id);
  const free = stalls.indexOf(null);
  return (
    <li class="let">
      <Bust art={GUILD_ART[id]} size={46} />
      <Tip tip={`Each stall brings ${percent(B.STALL)} more trade in ${lower(GUILDS[id].text)} It pays you ${marks(stallRent(sim))} a day.`}>
        <b>{GUILDS[id].name}</b>
        <small>{GUILDS[id].text}</small>
      </Tip>
      <Stepper
        label={`Stalls for the ${lower(GUILDS[id].name)}`}
        value={has}
        min={0}
        max={free === -1 ? has : has + 1}
        set={(n) => (n > has ? act({ t: 'stall', n: free, guild: id }) : act({ t: 'stall', n: stalls.lastIndexOf(id), guild: null }))}
      />
    </li>
  );
}

function Stalls({ sim }: { sim: Sim }) {
  const { policy, ledger, stalls, visit, nextVisit } = sim.s;
  const { TOLL, TARIFF } = B;
  const square = hasSquare(sim);
  const taken = stalls.filter(Boolean).length;
  const lines: Line[] = [];
  const size = homeSize(sim, lines);
  return (
    <>
      {square ? (
        <p class="said">
          {num(taken)} of {plural(stalls.length, 'stall')} let. A guild with a stall brings more trade in its own goods, and pays you {marks(stallRent(sim))} a day.
        </p>
      ) : (
        <p class="said">
          Without a square the merchants trade off the back of a cart, and take less than half as much.{' '}
          <button type="button" class="link" onClick={() => goTo('build', { group: 'trade', deed: 'market' })}>
            Build one
          </button>{' '}
          to let stalls and bring in caravans.
        </p>
      )}
      <ul class="list terms">
        {square && GUILD_LIST.map((x) => <Guild key={x.id} sim={sim} id={x.id} />)}
        <Term name="Toll" note={`${marks(ledger.yesterday.toll ?? 0)} yesterday`} tip={`Your share of everything the merchants sell. Each 1% also puts ${TOLL.bite}% of the trade off coming.`}>
          <Stepper label="Toll" value={policy.toll} min={TOLL.min} max={TOLL.max} step={TOLL.step} show={percent(policy.toll)} set={(n) => act({ t: 'policy', set: { toll: n } })} />
        </Term>
        <Term name="Tariff" note={`${marks(ledger.season.tariff ?? 0)} this season`} tip={`Your share of what visiting caravans trade with your merchants. Each 1% also makes them ${TARIFF.bite}% longer in coming.`}>
          <Stepper label="Tariff" value={policy.tariff} min={TARIFF.min} max={TARIFF.max} step={TARIFF.step} show={percent(policy.tariff)} set={(n) => act({ t: 'policy', set: { tariff: n } })} />
        </Term>
      </ul>
      <dl class="facts">
        <Fact name="Size of the market" tip={() => <Sum title="How much trade there is" lines={lines} places={2} total={`${cents(size)}`} note="1 is a small town. A bigger market takes more before its price moves, and pays more toll." />}>
          {cents(size)}
        </Fact>
        {square && !visit && (
          <Fact name="Next caravan" tip="Roughly. They come less often in winter, and less often the more you charge them.">
            in {plural(Math.max(1, daysLeft(sim, nextVisit)), 'day')}
          </Fact>
        )}
      </dl>
    </>
  );
}

export function Trade({ sim }: { sim: Sim }) {
  const { visit } = sim.s;
  // They may have gone home since.
  const on = ui.trade === 'callers' && !visit ? 'market' : ui.trade;
  return (
    <>
      <Seg
        label="Show"
        options={[
          { id: 'market', name: 'Market' },
          ...(visit ? [{ id: 'callers' as const, name: 'Callers', dot: on !== 'callers' }] : []),
          { id: 'towns', name: 'Towns' },
          { id: 'stalls', name: 'Stalls' },
        ]}
        value={on}
        set={(trade) => setUi({ trade })}
      />
      {on === 'market' && <Market sim={sim} />}
      {on === 'callers' && visit && <Callers sim={sim} v={visit} />}
      {on === 'towns' && <Towns sim={sim} />}
      {on === 'stalls' && <Stalls sim={sim} />}
    </>
  );
}
