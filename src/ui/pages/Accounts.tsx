/** The books: what came in, what went out, what it's all worth, how that's been going, and who's owed. */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { game } from '../../app/game';
import { goTo, setUi, ui } from '../../app/store';
import { B, BUILDINGS, GOODS, GOOD_LIST, LENDERS, LENDER_LIST, SEASONS, TOWNS, TOWN_LIST, season, type GoodId, type LenderId, type TownId } from '../../data';
import { LENDER_ART } from '../../render/art/cast';
import {
  HEADINGS, HEADING_IDS, canBorrow, creditLimit, dateOf, dayOf, daysLeft, debt, grown, hours, inDays, inWords, lower, manned, mood, netWorth, now, num, offer,
  percent, plural, priceOf, profit, rateFrom, seasonNo, seasonOf, the, total, yearOf,
  type Book, type Line, type Loan, type Sim,
} from '../../sim';
import { Away, Bust, Fact, Fold, Marks, Part, Press, Seg, Stepper } from '../bits';
import { Columns, Lines } from '../Chart';
import { act } from '../control';
import { cents, hundredths, marks, signed, tenth, whole } from '../say';
import { Sum, Tip } from '../Tip';

// ---------------------------------------------------------------------------------------------
// Profit and loss
// ---------------------------------------------------------------------------------------------

interface Column {
  name: string;
  small?: string;
  book: Book;
}

function Statement({ sim }: { sim: Sim }) {
  const { ledger, tick } = sim.s;
  const byDay = ui.books === 'days';
  const last = ledger.past.at(-1);
  const columns: Column[] = byDay
    ? [{ name: 'Today', small: 'so far', book: ledger.today }, ...(dayOf(tick) > 0 ? [{ name: 'Yesterday', book: ledger.yesterday }] : [])]
    : [{ name: SEASONS[now(sim)], small: 'so far', book: ledger.season }, ...(last ? [{ name: SEASONS[season(last.n)], book: last.book }] : [])];
  const show = (n: number): string => signed(n, byDay ? (x) => Math.round(x * 10) / 10 : Math.round);
  const cells = (of: (b: Book) => number): ComponentChildren =>
    columns.map((c) => {
      const n = of(c.book);
      return (
        <td key={c.name} class={show(n) === '0' ? 'nil' : ''}>
          {show(n)}
        </td>
      );
    });
  const used = HEADING_IDS.filter((h) => columns.some((c) => show(c.book[h] ?? 0) !== '0'));
  const invested = used.some((h) => HEADINGS[h].kind === 'invest');
  const part = (kind: 'in' | 'out' | 'invest', name: string, sum?: string): ComponentChildren => {
    const list = used.filter((h) => HEADINGS[h].kind === kind);
    return (
      <tbody>
        <tr class="books-part">
          <th scope="rowgroup" colSpan={columns.length + 1}>
            {name}
          </th>
        </tr>
        {list.map((h) => (
          <tr key={h}>
            <th scope="row">
              <Tip tip={HEADINGS[h].text}>{HEADINGS[h].name}</Tip>
            </th>
            {cells((b) => b[h] ?? 0)}
          </tr>
        ))}
        {list.length === 0 && (
          <tr>
            <th scope="row" class="nil" colSpan={columns.length + 1}>
              Nothing yet
            </th>
          </tr>
        )}
        {sum && (
          <tr class="books-total">
            <th scope="row">{sum}</th>
            {cells((b) => total(b, [kind]))}
          </tr>
        )}
      </tbody>
    );
  };
  return (
    <Part
      title="Profit and loss"
      aside={
        <Seg
          small
          label="Set out by"
          options={[
            { id: 'seasons', name: 'Seasons' },
            { id: 'days', name: 'Days' },
          ]}
          value={ui.books}
          set={(books) => setUi({ books })}
        />
      }
    >
      {used.length === 0 ? (
        <p class="soft">Nothing has come in or gone out yet.</p>
      ) : (
        <table class="books">
          <thead>
            <tr>
              <td />
              {columns.map((c) => (
                <th key={c.name} scope="col">
                  {c.name}
                  {c.small && <small> {c.small}</small>}
                </th>
              ))}
            </tr>
          </thead>
          {part('in', 'Coming in', 'All that came in')}
          {part('out', 'Going out', 'All that went out')}
          <tbody>
            <tr class="books-profit">
              <th scope="row">
                <Tip tip="What the colony made by being a colony, before you built, bought or borrowed anything.">Profit</Tip>
              </th>
              {cells(profit)}
            </tr>
          </tbody>
          {/* If there wasn't any, the treasury went up or down by the profit, and that's been said. */}
          {invested && part('invest', 'Invested and borrowed')}
          {invested && (
            <tbody>
              <tr class="books-total">
                <th scope="row">
                  <Tip tip="Profit, and whatever you invested or borrowed. It’s what the treasury has gone up or down by.">Change in the treasury</Tip>
                </th>
                {cells((b) => total(b, ['in', 'out', 'invest']))}
              </tr>
            </tbody>
          )}
        </table>
      )}
    </Part>
  );
}

const seasonText = (n: number): string => `${SEASONS[season(n)]}, year ${yearOf(hours(n * B.DAYS))}`;

/** The charts again, for anybody who'd rather read them. */
const Figures = ({ name, head, rows }: { name: string; head: readonly string[]; rows: () => readonly (readonly string[])[] }) => (
  <Away name={name}>
    {() => (
      <div class="twin" tabIndex={0} role="region" aria-label={name}>
        <table>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows().map(([first, ...rest]) => (
              <tr key={first}>
                <th scope="row">{first}</th>
                {rest.map((x, i) => (
                  <td key={i}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </Away>
);

function Seasons({ sim }: { sim: Sim }) {
  const { ledger, tick, coin, settlers } = sim.s;
  if (ledger.past.length === 0) return null;
  const this_ = { n: seasonNo(tick), book: ledger.season, coin, worth: netWorth(sim), people: settlers.length };
  const list = [...ledger.past, this_];
  return (
    <Part title="Profit">
      <Columns
        label="Profit for each season"
        stamp={`${this_.n} ${Math.round(profit(this_.book))}`}
        list={list.map((s) => ({ n: s.n, value: profit(s.book), name: s === this_ ? `${seasonText(s.n)}, so far` : seasonText(s.n) }))}
        show={(n) => marks(Math.round(n))}
      />
      <Figures
        name="The same, in figures"
        head={['Season', 'Profit', 'Treasury', 'Worth', 'Settlers']}
        rows={() => [...list].reverse().map((s) => [s === this_ ? 'So far' : `${SEASONS[season(s.n)]} ${yearOf(hours(s.n * B.DAYS))}`, signed(profit(s.book)), whole(s.coin), whole(s.worth), num(s.people)])}
      />
    </Part>
  );
}

// ---------------------------------------------------------------------------------------------
// What it's all worth
// ---------------------------------------------------------------------------------------------

function Balance({ sim }: { sim: Sim }) {
  const lines: Line[] = [];
  const worth = netWorth(sim, lines);
  const [own, owe] = [lines.filter((l) => (l.add ?? 0) >= 0), lines.filter((l) => (l.add ?? 0) < 0)];
  const part = (name: string, list: Line[]): ComponentChildren =>
    list.length > 0 && (
      <tbody>
        {owe.length > 0 && (
          <tr class="books-part">
            <th scope="rowgroup" colSpan={2}>
              {name}
            </th>
          </tr>
        )}
        {list.map((l) => (
          <tr key={l.text}>
            <th scope="row">{l.text}</th>
            <td>{whole(Math.abs(l.add ?? 0))}</td>
          </tr>
        ))}
        {owe.length > 0 && (
          <tr class="books-total">
            <th scope="row">All told</th>
            <td>{whole(Math.abs(list.reduce((n, l) => n + (l.add ?? 0), 0)))}</td>
          </tr>
        )}
      </tbody>
    );
  return (
    <Part title="What it’s all worth">
      <table class="books">
        {part('What you own', own)}
        {part('What you owe', owe)}
        <tbody>
          <tr class="books-profit">
            <th scope="row">What you’re worth</th>
            <td>{whole(worth)}</td>
          </tr>
        </tbody>
      </table>
    </Part>
  );
}

/** Only when there's nothing in the till. It's urgent, so it goes first. */
function Overdrawn({ sim }: { sim: Sim }) {
  const { coin, broke, tick, blacklist } = sim.s;
  if (coin >= 0) return null;
  return (
    <Part title={<span class="wont">The treasury is empty</span>}>
      <p>
        You’re {marks(-coin)} overdrawn, and it costs {tenth(B.OVERDRAFT * 100)}% a day. If there’s nothing in the till in {plural(B.GRACE - broke, 'day')}, the Crown takes the island back.
      </p>
      <div class="buttons">
        <button type="button" class="btn btn-main" onClick={() => goTo('trade', { trade: 'market' })}>
          Sell something
        </button>
        {ui.accounts !== 'loans' && tick >= blacklist && (
          <button type="button" class="btn btn-plain" onClick={() => setUi({ accounts: 'loans' })}>
            See the lenders
          </button>
        )}
      </div>
    </Part>
  );
}

const Books = ({ sim }: { sim: Sim }) => (
  <>
    <Overdrawn sim={sim} />
    <Statement sim={sim} />
    <Balance sim={sim} />
  </>
);

// ---------------------------------------------------------------------------------------------
// Charts
// ---------------------------------------------------------------------------------------------

const dayText = (day: number): string => `${SEASONS[seasonOf(hours(day))]} ${dateOf(hours(day))}`;
/** The last so many entries of some lists that all ended yesterday, newest first, with today's on top. */
function byDay(sim: Sim, days: number, lists: readonly { past: readonly number[]; now: number; show: (n: number) => string }[]): string[][] {
  const today = dayOf(sim.s.tick);
  const n = Math.min(days - 1, lists[0]!.past.length);
  return [['Now', ...lists.map((l) => l.show(l.now))], ...Array.from({ length: n }, (_, i) => [dayText(today - 1 - i), ...lists.map((l) => l.show(l.past.at(-1 - i)!))])];
}

const SPANS = [
  { id: '24', name: 'Half a year' },
  { id: '48', name: 'A year' },
  { id: '96', name: 'Two years' },
] as const;

function Charts({ sim }: { sim: Sim }) {
  const { ledger, coin, settlers, tick } = sim.s;
  const today = dayOf(tick);
  const days = Number(ui.span);
  const [worth, spirits] = [netWorth(sim), mood(sim)];
  const lists = [
    { past: ledger.coin, now: coin, show: whole },
    { past: ledger.worth, now: worth, show: whole },
    { past: ledger.people, now: settlers.length, show: num },
    { past: ledger.mood, now: spirits, show: whole },
  ];
  const frame = { days, today };
  return (
    <>
      <div class="lots">
        <span>How far back</span>
        <Seg small label="How far back" options={SPANS} value={ui.span} set={(span) => setUi({ span })} />
      </div>
      <Part title="Treasury">
        <Lines {...frame} filled label="Marks in the treasury" stamp={`${days} ${today} ${Math.round(coin)}`} series={[{ name: 'in the treasury', past: ledger.coin, now: coin }]} show={(n) => marks(Math.floor(n))} />
      </Part>
      <Seasons sim={sim} />
      <Part title="What you’re worth">
        <Lines {...frame} filled label="What you’re worth, in marks" stamp={`${days} ${today} ${Math.round(worth)}`} series={[{ name: 'all told', past: ledger.worth, now: worth }]} show={(n) => marks(Math.floor(n))} />
      </Part>
      <Part title="Settlers">
        <Lines {...frame} filled label="How many settlers there are" stamp={`${days} ${today} ${settlers.length}`} series={[{ name: 'on the island', past: ledger.people, now: settlers.length }]} show={(n) => plural(Math.round(n), 'settler')} />
      </Part>
      <Part title="Mood">
        <Lines {...frame} filled top={100} label="Their mood, out of 100" stamp={`${days} ${today} ${Math.round(spirits)}`} series={[{ name: 'out of 100', past: ledger.mood, now: spirits }]} show={(n) => num(Math.round(n))} mark={{ name: 'is when people leave', at: B.LEAVE_MOOD }} />
        <Figures name="These four, in figures" head={['Day', 'Treasury', 'Worth', 'Settlers', 'Mood']} rows={() => byDay(sim, days, lists)} />
      </Part>
      <Quotes sim={sim} days={days} />
    </>
  );
}

/** One good, here and somewhere else. It's where caravans come from. */
function Quotes({ sim, days }: { sim: Sim; days: number }) {
  const { good, town } = ui.quote;
  const { prices, tick } = sim.s;
  const today = dayOf(tick);
  const [here, there] = [priceOf(sim, 'home', good), priceOf(sim, town, good)];
  const gap = there - here;
  const name = TOWNS[town].name;
  return (
    <Part title="Prices">
      <div class="pickers">
        <label>
          <span>Of</span>
          <select value={good} onChange={(e) => setUi({ quote: { good: e.currentTarget.value as GoodId, town } })}>
            {GOOD_LIST.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>here and at</span>
          <select value={town} onChange={(e) => setUi({ quote: { good, town: e.currentTarget.value as TownId } })}>
            {TOWN_LIST.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Lines
        days={days}
        today={today}
        height={132}
        label={`Price of ${lower(GOODS[good].name)} here and at ${name}`}
        stamp={`${days} ${today} ${good} ${town} ${cents(here)} ${cents(there)}`}
        series={[
          { name: 'here', past: prices.home[good], now: here },
          { name: `at ${name}`, past: prices[town][good], now: there },
        ]}
        show={cents}
      />
      <p class="soft">
        {Math.abs(gap) < 0.05 ? 'There’s nothing in it today' : `It’s ${cents(Math.abs(gap))} ${gap > 0 ? 'dearer' : 'cheaper'} there today`}, before the merchants’ cut and the mule.{' '}
        <button type="button" class="link" onClick={() => goTo('trade', { trade: 'towns' })}>
          Plan a caravan
        </button>
      </p>
      <Figures
        name="The same, in figures"
        head={['Day', 'Here', name]}
        rows={() => byDay(sim, days, [{ past: prices.home[good], now: here, show: cents }, { past: prices[town][good], now: there, show: cents }])}
      />
    </Part>
  );
}

// ---------------------------------------------------------------------------------------------
// Loans
// ---------------------------------------------------------------------------------------------

/** Where a rate of interest comes from, and what would bring it down. */
function Rate({ sim, id }: { sim: Sim; id: LenderId }) {
  const lines: Line[] = [];
  const rate = rateFrom(sim, id, lines);
  const clerks = BUILDINGS.counting.effects!.filter((e) => e.stat === 'interest');
  return (
    <Sum
      title="Interest, in parts of a hundred"
      lines={hundredths(lines)}
      total={`${tenth(rate * 100)}% a season`}
      note={`And interest on the interest.${manned(sim, 'counting') ? '' : ` With clerks in a counting house, ${inWords(clerks)[0]!}.`}`}
    />
  );
}

/** A loan you have. */
function Owed({ sim, l }: { sim: Sim; l: Loan }) {
  const days = daysLeft(sim, l.due);
  const due = Math.ceil(grown(sim, l.rate, l.owed, days));
  const purse = Math.max(0, sim.s.coin);
  const all = purse >= l.owed;
  const pay = (amount: number): void => void act({ t: 'repay', id: l.id, amount });
  return (
    <>
      <p>
        They’ll want {marks(due)} on the day. If it isn’t in the treasury, the bailiffs help themselves from the stores at {percent(B.BAILIFF)} of the price, and you lose {B.DEFAULT_STANDING} standing.
      </p>
      <dl class="facts">
        <Fact name="Owed today" tip={`You borrowed ${num(l.borrowed)}. Interest is added every midnight, and by the day it’s due you’ll owe ${marks(due)}.`}>
          {marks(l.owed)}
        </Fact>
        <Fact name="Interest" tip={() => <Rate sim={sim} id={l.lender} />}>
          {tenth(rateFrom(sim, l.lender) * 100)}% a season
        </Fact>
      </dl>
      <Press main can={purse >= 1} sum={<Marks>−{tenth(all ? l.owed : Math.floor(purse))}</Marks>} go={() => pay(l.owed)}>
        {all ? 'Pay it off' : 'Pay what you have'}
      </Press>
      <div class="buttons">
        {[100, Math.floor(l.owed / 2)]
          .filter((n, i) => n >= 10 && n < l.owed && (i === 0 || n > 100))
          .map((n, i) => (
            <button key={i} type="button" class="btn btn-plain" disabled={purse < n} onClick={() => pay(n)}>
              {i === 0 ? `Pay ${num(n)}` : 'Pay half'}
            </button>
          ))}
      </div>
    </>
  );
}

/** One you could have. */
function Lender({ sim, id }: { sim: Sim; id: LenderId }) {
  const { name, text, upTo, term } = LENDERS[id];
  const step = upTo <= 500 ? 50 : upTo <= 2000 ? 100 : 500;
  const [want, setWant] = useState(Math.round(upTo / 2 / step) * step);
  const most = offer(sim, id);
  const top = Math.max(step, Math.floor(most / step) * step);
  const n = Math.min(want, top);
  const can = canBorrow(sim, id, n);
  const back = grown(sim, LENDERS[id].rate, n, term * B.DAYS);
  return (
    <>
      <p>{text}</p>
      <dl class="facts">
        <Fact name="Interest" tip={() => <Rate sim={sim} id={id} />}>
          {tenth(rateFrom(sim, id) * 100)}% a season
        </Fact>
        <Fact name="Due in" tip={`${num(term * B.DAYS)} days. You can pay it off sooner, and it costs less.`}>
          {plural(term, 'season')}
        </Fact>
      </dl>
      {can.ok ? (
        <>
          <div class="borrow">
            <Stepper label={`How much from ${the(name)}`} value={n} min={step} max={top} step={step} set={setWant} />
            <span>You’d owe {marks(Math.ceil(back))} at the end of it.</span>
          </div>
          <Press main can sum={<Marks>+{num(n)}</Marks>} go={() => act({ t: 'borrow', lender: id, amount: n })}>
            Borrow
          </Press>
        </>
      ) : (
        <p class="wont">{can.why}</p>
      )}
    </>
  );
}

function Loans({ sim }: { sim: Sim }) {
  const { loans, blacklist, tick } = sim.s;
  const owed = debt(sim);
  const shut = tick < blacklist;
  const flip = (id: LenderId) => () => setUi({ lender: ui.lender === id ? null : id });
  return (
    <>
      <Overdrawn sim={sim} />
      <p class={`said ${shut ? 'wont' : ''}`}>
        {shut ? (
          `You had a loan and didn’t pay it. Nobody will lend to you for another ${inDays(sim, blacklist)}.`
        ) : (
          <>
            {owed > 0 ? `You owe ${marks(owed)}, and` : 'You'} could owe up to{' '}
            <Tip tip={`Half of what the colony’s worth, or ${marks(B.CREDIT_MIN)} if that’s more.`}>{marks(Math.floor(creditLimit(sim)))}</Tip>, with one loan from each of them at a time.
          </>
        )}
      </p>
      <ul class="list">
        {[...loans]
          .sort((x, y) => x.due - y.due)
          .map((l) => {
            const days = daysLeft(sim, l.due);
            return (
              <Fold
                key={l.id}
                class="lender"
                open={ui.lender === l.lender}
                flip={flip(l.lender)}
                picture={<Bust art={LENDER_ART[l.lender]} size={48} />}
                name={LENDERS[l.lender].name}
                under={`You owe them ${marks(l.owed)}`}
                end={<small class={days <= 6 ? 'wont' : ''}>Due in {plural(days, 'day')}</small>}
              >
                <Owed sim={sim} l={l} />
              </Fold>
            );
          })}
        {LENDER_LIST.filter(({ id }) => !loans.some((l) => l.lender === id)).map(({ id, name, upTo }) => (
          <Fold key={id} class="lender" open={ui.lender === id} flip={flip(id)} picture={<Bust art={LENDER_ART[id]} size={48} />} name={name} under={`Up to ${marks(upTo)}`}>
            <Lender sim={sim} id={id} />
          </Fold>
        ))}
      </ul>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------------------------

export function Accounts({ sim }: { sim: Sim }) {
  return (
    <>
      <Seg
        label="Show"
        options={[
          { id: 'books', name: 'Books' },
          { id: 'charts', name: 'Charts' },
          { id: 'loans', name: 'Loans', dot: ui.accounts !== 'loans' && game.alerts(sim).some((a) => a.id.startsWith('loan')) },
        ]}
        value={ui.accounts}
        set={(accounts) => setUi({ accounts })}
      />
      {ui.accounts === 'charts' ? <Charts sim={sim} /> : ui.accounts === 'loans' ? <Loans sim={sim} /> : <Books sim={sim} />}
    </>
  );
}
