/** The books: what came in, what went out, what it's all worth, how that's been going, and who's owed. */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { goTo, setUi, ui } from '../../app/store';
import { B, GOODS, GOOD_LIST, LENDERS, LENDER_LIST, SEASONS, TOWNS, TOWN_LIST, season, type GoodId, type LenderId, type TownId } from '../../data';
import { LENDER_ART } from '../../render/art/cast';
import {
  HEADINGS, HEADING_IDS, alerts, canBorrow, creditLimit, dateOf, dayOf, daysLeft, debt, grown, hasClerks, hours, inDays, lower, mood, netWorth, now, num, offer,
  percent, plural, priceOf, profit, rateFrom, seasonNo, seasonOf, the, total, yearOf,
  type Book, type Line, type Loan, type Sim,
} from '../../sim';
import { Bust, Card, Seg, Stat, Stepper } from '../bits';
import { Columns, Lines } from '../Chart';
import { act } from '../control';
import { cents, marks, signed, tenth, whole } from '../say';
import { Tip } from '../Tip';

const LENDER_BAND: Record<LenderId, string> = { abbey: '#d9b98f', bardolf: '#a9d3bb', goldsmiths: '#ecc46f' };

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
  const part = (kind: 'in' | 'out' | 'invest', name: string, sum?: string): ComponentChildren => {
    const list = HEADING_IDS.filter((h) => HEADINGS[h].kind === kind && columns.some((c) => show(c.book[h] ?? 0) !== '0'));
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
    <Card title="Profit and loss" badge="accounts">
      <Seg
        small
        label="Set out by"
        options={[
          { id: 'seasons', name: 'By season' },
          { id: 'days', name: 'By day' },
        ]}
        value={ui.books}
        set={(books) => setUi({ books })}
      />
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
        {part('invest', 'Invested and borrowed')}
        <tbody>
          <tr class="books-total">
            <th scope="row">
              <Tip tip="Profit, and whatever you invested or borrowed. It’s what the treasury has gone up or down by.">Change in the treasury</Tip>
            </th>
            {cells((b) => total(b, ['in', 'out', 'invest']))}
          </tr>
        </tbody>
      </table>
    </Card>
  );
}

const seasonText = (n: number): string => `${SEASONS[season(n)]}, year ${yearOf(hours(n * B.DAYS))}`;

/** The charts again, for anybody who'd rather read them. Nothing's drawn until it's opened. */
function Figures({ name, head, rows }: { name: string; head: readonly string[]; rows: () => readonly (readonly string[])[] }) {
  const [open, setOpen] = useState(false);
  return (
    <details class="twin" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{name}</summary>
      {open && (
        <div class="twin-roll" tabIndex={0} role="region" aria-label={name}>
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
    </details>
  );
}

function Seasons({ sim }: { sim: Sim }) {
  const { ledger, tick, coin, settlers } = sim.s;
  if (ledger.past.length === 0) return null;
  const this_ = { n: seasonNo(tick), book: ledger.season, coin, worth: netWorth(sim), people: settlers.length };
  const list = [...ledger.past, this_];
  return (
    <Card title="Season by season" badge="harvest">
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
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------
// What it's all worth
// ---------------------------------------------------------------------------------------------

function Balance({ sim }: { sim: Sim }) {
  const lines: Line[] = [];
  const worth = netWorth(sim, lines);
  const part = (name: string, sum: string, list: Line[]): ComponentChildren =>
    list.length > 0 && (
      <tbody>
        <tr class="books-part">
          <th scope="rowgroup" colSpan={2}>
            {name}
          </th>
        </tr>
        {list.map((l) => (
          <tr key={l.text}>
            <th scope="row">{l.text}</th>
            <td>{whole(Math.abs(l.add ?? 0))}</td>
          </tr>
        ))}
        <tr class="books-total">
          <th scope="row">{sum}</th>
          <td>{whole(Math.abs(list.reduce((n, l) => n + (l.add ?? 0), 0)))}</td>
        </tr>
      </tbody>
    );
  return (
    <Card title="Balance sheet" badge="house">
      <table class="books">
        {part('What you own', 'All told', lines.filter((l) => (l.add ?? 0) >= 0))}
        {part('What you owe', 'All told', lines.filter((l) => (l.add ?? 0) < 0))}
        <tbody>
          <tr class="books-profit">
            <th scope="row">What you’re worth</th>
            <td>{whole(worth)}</td>
          </tr>
        </tbody>
      </table>
      <p class="soft">
        On the strength of that you could owe up to {marks(Math.floor(creditLimit(sim)))}, and at {marks(B.PRINCE)} they’d have to call you a Merchant Prince.
      </p>
    </Card>
  );
}

/** Only when there's nothing in the till. It's urgent, so it goes first. */
function Overdrawn({ sim }: { sim: Sim }) {
  const { coin, broke, tick, blacklist } = sim.s;
  if (coin >= 0) return null;
  return (
    <Card title="The treasury is empty" badge="trouble" band="#e8b0a4" aside={`${plural(B.GRACE - broke, 'day')} left`}>
      <p>
        You’re {marks(-coin)} overdrawn, and it costs {tenth(B.OVERDRAFT * 100)}% a day. If there’s nothing in the till in {plural(B.GRACE - broke, 'day')}, the Crown takes the island back.
      </p>
      <div class="loading">
        <button type="button" class="btn btn-gold" onClick={() => goTo('trade', { trade: 'market' })}>
          Sell something
        </button>
        {ui.accounts !== 'loans' && tick >= blacklist && (
          <button type="button" class="btn btn-plain" onClick={() => setUi({ accounts: 'loans' })}>
            See the lenders
          </button>
        )}
      </div>
    </Card>
  );
}

const Books = ({ sim }: { sim: Sim }) => (
  <>
    <Overdrawn sim={sim} />
    <Statement sim={sim} />
    <Seasons sim={sim} />
    <Balance sim={sim} />
    <p class="footnote">
      Wages, rent and provisions are set{' '}
      <button type="button" class="link" onClick={() => goTo('people', { people: 'settlers' })}>
        on the People page
      </button>
      , and tolls, tariffs and stalls{' '}
      <button type="button" class="link" onClick={() => goTo('trade', { trade: 'market' })}>
        at the market
      </button>
      .
    </p>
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
      <div class="lots bare">
        <span>How far back</span>
        <Seg small label="How far back" options={SPANS} value={ui.span} set={(span) => setUi({ span })} />
      </div>
      <Card title="Treasury" badge="coin">
        <Lines {...frame} filled label="Marks in the treasury" stamp={`${days} ${today} ${Math.round(coin)}`} series={[{ name: 'in the treasury', past: ledger.coin, now: coin }]} show={(n) => marks(Math.floor(n))} />
      </Card>
      <Card title="What you’re worth" badge="house">
        <Lines {...frame} filled label="What you’re worth, in marks" stamp={`${days} ${today} ${Math.round(worth)}`} series={[{ name: 'all told', past: ledger.worth, now: worth }]} show={(n) => marks(Math.floor(n))} />
      </Card>
      <Card title="Settlers" badge="people">
        <Lines {...frame} filled label="How many settlers there are" stamp={`${days} ${today} ${settlers.length}`} series={[{ name: 'on the island', past: ledger.people, now: settlers.length }]} show={(n) => plural(Math.round(n), 'settler')} />
      </Card>
      <Card title="Mood" badge="mood">
        <Lines {...frame} filled top={100} label="Their mood, out of 100" stamp={`${days} ${today} ${Math.round(spirits)}`} series={[{ name: 'out of 100', past: ledger.mood, now: spirits }]} show={(n) => num(Math.round(n))} mark={{ name: 'is when people leave', at: B.LEAVE_MOOD }} />
        <Figures name="These four, in figures" head={['Day', 'Treasury', 'Worth', 'Settlers', 'Mood']} rows={() => byDay(sim, days, lists)} />
      </Card>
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
    <Card title="Prices" badge="trade">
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
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------
// Loans
// ---------------------------------------------------------------------------------------------

const rateText = (sim: Sim): string => (hasClerks(sim) ? 'Your clerks have already argued it down.' : `A counting house with clerks in it would argue it down to ${percent(B.COUNTING_RATE)} of that.`);

function Owed({ sim, l }: { sim: Sim; l: Loan }) {
  const { name } = LENDERS[l.lender];
  const days = daysLeft(sim, l.due);
  const due = Math.ceil(grown(sim, l.rate, l.owed, days));
  const purse = Math.max(0, sim.s.coin);
  const all = purse >= l.owed;
  const pay = (amount: number): void => void act({ t: 'repay', id: l.id, amount });
  return (
    <Card title={name} band={LENDER_BAND[l.lender]} aside={days <= 6 ? <span class="wont">Due in {plural(days, 'day')}</span> : 'You owe them'} class="letter">
      <div class="says says-two">
        <Bust art={LENDER_ART[l.lender]} size={82} tint={LENDER_BAND[l.lender]} />
        <p>
          They’ll want {marks(due)} on the day. If it isn’t in the treasury, the bailiffs help themselves from the stores at {percent(B.BAILIFF)} of the price, and you lose {B.DEFAULT_STANDING} standing.
        </p>
      </div>
      <div class="figures three">
        <Stat badge="coin" name="owed" tip={`You borrowed ${num(l.borrowed)}. Interest is added every midnight, and by the day it’s due you’ll owe ${marks(due)}.`}>
          {tenth(l.owed)}
        </Stat>
        <Stat badge="accounts" name="a season" tip={`Interest, and interest on the interest. ${rateText(sim)}`}>
          {tenth(rateFrom(sim, l.lender) * 100)}%
        </Stat>
        <Stat badge="letter" name="to pay it back" tip="The sooner you pay it off, the less it costs.">
          {plural(days, 'day')}
        </Stat>
      </div>
      <div class="pay">
        <button type="button" class={`ticket ${purse >= 1 ? 'can' : ''}`} onClick={() => pay(l.owed)}>
          <span class="amount">
            <i class="coin" aria-hidden="true" />−{tenth(all ? l.owed : Math.floor(purse))}
            <span class="sr"> marks</span>
          </span>
          <b>{all ? 'Pay it off' : 'Pay what you have'}</b>
        </button>
        <span class="loading">
          {[100, Math.floor(l.owed / 2)]
            .filter((n, i) => n >= 10 && n < l.owed && (i === 0 || n > 100))
            .map((n, i) => (
              <button key={i} type="button" class="btn btn-plain" disabled={purse < n} onClick={() => pay(n)}>
                {i === 0 ? `Pay ${num(n)}` : 'Pay half'}
              </button>
            ))}
        </span>
      </div>
    </Card>
  );
}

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
    <Card title={name} band={LENDER_BAND[id]} class="letter">
      <div class="says says-two">
        <Bust art={LENDER_ART[id]} size={82} tint={LENDER_BAND[id]} />
        <p>{text}</p>
      </div>
      <div class="figures three">
        <Stat badge="coin" name="at most" tip={`They’ll go up to ${marks(upTo)}, and nobody lets you owe more than half of what the colony’s worth.${can.ok ? ` Today that makes it ${num(most)}.` : ''}`}>
          {num(upTo)}
        </Stat>
        <Stat badge="accounts" name="a season" tip={`Interest, and interest on the interest. ${rateText(sim)}`}>
          {tenth(rateFrom(sim, id) * 100)}%
        </Stat>
        <Stat badge="letter" name="to pay it back" tip={`${num(term * B.DAYS)} days. You can pay it off sooner, and it costs less.`}>
          {plural(term, 'season')}
        </Stat>
      </div>
      <div class="pay">
        <button type="button" class={`ticket ${can.ok ? 'can' : ''}`} onClick={() => act({ t: 'borrow', lender: id, amount: n })}>
          <span class="amount">
            <i class="coin" aria-hidden="true" />+{num(n)}
            <span class="sr"> marks</span>
          </span>
          <b>Borrow</b>
        </button>
        {can.ok ? (
          <span class="borrow">
            <Stepper label={`How much from ${the(name)}`} value={n} min={step} max={top} step={step} set={setWant} />
            <small>You’d owe {marks(Math.ceil(back))} at the end of it.</small>
          </span>
        ) : (
          <small class="wont">{can.why}</small>
        )}
      </div>
    </Card>
  );
}

function Loans({ sim }: { sim: Sim }) {
  const { loans, blacklist, tick } = sim.s;
  const limit = creditLimit(sim);
  const owed = debt(sim);
  return (
    <>
      <Overdrawn sim={sim} />
      {tick < blacklist && (
        <Card title="Word has got round" badge="trouble" band="#e8b0a4">
          <p>You had a loan and didn’t pay it. Nobody will lend to you for another {inDays(sim, blacklist)}.</p>
        </Card>
      )}
      {[...loans]
        .sort((x, y) => x.due - y.due)
        .map((l) => (
          <Owed key={l.id} sim={sim} l={l} />
        ))}
      {tick >= blacklist && (
        <p class="footnote">
          You owe {marks(owed)}, and could owe up to <Tip tip={`Half of what the colony’s worth, or ${marks(B.CREDIT_MIN)} if that’s more.`}>{marks(Math.floor(limit))}</Tip>. One loan from each of them at a time.
        </p>
      )}
      {LENDER_LIST.filter(({ id }) => !loans.some((l) => l.lender === id)).map(({ id }) => (
        <Lender key={id} sim={sim} id={id} />
      ))}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------------------------

export function news(sim: Sim): string {
  const n = Math.round(profit(sim.s.ledger.season));
  return `${n === 0 ? 'Breaking even' : `${marks(Math.abs(n))} ${n > 0 ? 'up' : 'down'}`} this season`;
}

export function Accounts({ sim }: { sim: Sim }) {
  return (
    <>
      <Seg
        label="Show"
        options={[
          { id: 'books', name: 'Books' },
          { id: 'charts', name: 'Charts' },
          { id: 'loans', name: 'Loans', dot: ui.accounts !== 'loans' && alerts(sim).some((a) => a.id.startsWith('loan')) },
        ]}
        value={ui.accounts}
        set={(accounts) => setUi({ accounts })}
      />
      {ui.accounts === 'charts' ? <Charts sim={sim} /> : ui.accounts === 'loans' ? <Loans sim={sim} /> : <Books sim={sim} />}
    </>
  );
}
