import { game } from '../../app/game';
import { buzz, demand, incomeRate, offlineRate, upkeep, wages } from '../../sim/economy';
import { offlineCap } from '../../sim/offline';
import { Section } from '../bits';
import { gold, num, pct } from '../hooks';
import { Tip, linesOf } from '../Tip';

function Spark({ values, kind }: { values: number[]; kind: 'gain' | 'fame' }) {
  if (values.length < 2) return <div class="muted small">A minute or two more and there’ll be a chart here.</div>;
  const w = 280;
  const h = 56;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - (v / max) * (h - 4) - 2}`).join(' ');
  return (
    <svg class={`spark spark-${kind}`} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Last ${values.length} minutes, peak ${num(max)}`}>
      <polyline points={pts} fill="none" stroke-width="2.5" stroke-linejoin="round" />
    </svg>
  );
}

function Table({ rows, sign }: { rows: [string, number][]; sign: '+' | '−' }) {
  const total = rows.reduce((n, [, v]) => n + v, 0);
  return (
    <table class="table ledger-table">
      <tbody>
        {rows
          .filter(([, v]) => v > 0)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => (
            <tr key={k}>
              <td>{k}</td>
              <td class="num">
                {sign}
                {gold(v)}
              </td>
              <td class="num muted">{total > 0 ? pct(v / total) : ''}</td>
            </tr>
          ))}
      </tbody>
      <tfoot>
        <tr>
          <th>Total</th>
          <th class="num">
            {sign}
            {gold(total)}
          </th>
          <th />
        </tr>
      </tfoot>
    </table>
  );
}

export function LedgerPanel() {
  const sim = game.sim!;
  const l = sim.s.run.ledger;
  const b = buzz(sim);
  const hist = l.history.slice(-30);
  const incomes = hist.map((m) => Object.values(m.inn).reduce((a, v) => a + v, 0));
  const fames = hist.map((m) => m.fame);
  const last = l.history.at(-1);
  return (
    <div class="panel ledger-panel">
      <Section title="This minute, roughly">
        <dl class="stats">
          <Tip tag="div" body={() => ({ title: 'Income', text: 'Smoothed over the last few minutes.' })}>
            <dt>Income</dt>
            <dd class="gain">{gold(incomeRate(sim))}/min</dd>
          </Tip>
          <Tip tag="div" body={() => ({ title: 'Upkeep', lines: linesOf((ls) => upkeep(sim, ls)) })}>
            <dt>Upkeep</dt>
            <dd class="loss">{gold(upkeep(sim))}/min</dd>
          </Tip>
          <Tip tag="div" body={() => ({ title: 'Wages', lines: linesOf((ls) => wages(sim, ls)) })}>
            <dt>Wages</dt>
            <dd class="loss">{gold(wages(sim))}/min</dd>
          </Tip>
          <div>
            <dt>Fame</dt>
            <dd>+{num(l.fameRate)}/min</dd>
          </div>
          <Tip tag="div" body={() => ({ title: 'Customers', lines: linesOf((ls) => demand(sim, ls)) })}>
            <dt>Parties</dt>
            <dd>{demand(sim).toFixed(1)}/min</dd>
          </Tip>
          <Tip tag="div" body={() => ({ title: `Buzz: ${b.label}`, text: b.advice, lines: linesOf((ls) => buzz(sim, ls)) })}>
            <dt>Buzz</dt>
            <dd>
              {b.label} (×{b.value.toFixed(2)})
            </dd>
          </Tip>
          <Tip tag="div" body={() => ({ title: 'While you’re away', text: `The dungeon keeps running for up to ${num(offlineCap(sim) / 3600)} hours.`, lines: linesOf((ls) => offlineRate(sim, ls)) })}>
            <dt>Offline</dt>
            <dd>
              {pct(offlineRate(sim))} for {num(offlineCap(sim) / 3600)} h
            </dd>
          </Tip>
        </dl>
      </Section>
      <Section title="Income, last 30 minutes">
        <Spark values={incomes} kind="gain" />
      </Section>
      <Section title="Fame, last 30 minutes">
        <Spark values={fames} kind="fame" />
      </Section>
      {last && (
        <Section title="Last minute">
          <div class="ledger-cols">
            <Table rows={Object.entries(last.inn)} sign="+" />
            <Table rows={Object.entries(last.out)} sign="−" />
          </div>
        </Section>
      )}
      <Section title="This building, in total">
        <div class="ledger-cols">
          <div>
            <h4>Came in</h4>
            <Table rows={Object.entries(l.inn)} sign="+" />
          </div>
          <div>
            <h4>Went out</h4>
            <Table rows={Object.entries(l.out)} sign="−" />
          </div>
        </div>
      </Section>
    </div>
  );
}
