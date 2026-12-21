import type { ComponentChildren } from 'preact';
import { B } from '../data';
import { game } from '../app/game';
import { setUi, ui } from '../app/store';
import { progressOf, visibleGoals } from '../sim/progress';
import type { LogEntry } from '../sim/types';
import { Bar } from './bits';
import { clock, gold, num } from './hooks';
import { Icon, type IconName } from './Icon';

const KIND_ICON: Record<LogEntry['kind'], IconName> = {
  raid: 'raid',
  death: 'death',
  tenant: 'tenants',
  shop: 'shop',
  event: 'event',
  news: 'news',
  legend: 'legend',
};

const FILTERS: { id: typeof ui.logFilter; name: string }[] = [
  { id: 'all', name: 'All' },
  { id: 'raid', name: 'Raids' },
  { id: 'death', name: 'Deaths' },
  { id: 'tenant', name: 'Tenants' },
  { id: 'news', name: 'News' },
  { id: 'legend', name: 'Kevin' },
];

/** Mort's list. `advice`, when there is any, takes the place of a job's own hint. */
export function Goals({ compact = false, count = compact ? 1 : 3, advice }: { compact?: boolean; count?: number; advice?: ComponentChildren }) {
  const sim = game.sim!;
  const goals = visibleGoals(sim, count);
  if (goals.length === 0) return <div class="goals muted small">{advice || 'Mort has run out of advice. That’s never happened before.'}</div>;
  return (
    <div class={`goals ${compact ? 'compact' : ''}`}>
      {!compact && <h3 class="goals-title">Mort’s list</h3>}
      {goals.map((g) => {
        const p = progressOf(sim, g.done);
        const reward = [g.reward.gold ? gold(g.reward.gold) : '', g.reward.fame ? `${num(g.reward.fame)} fame` : '', g.reward.favours ? `${g.reward.favours} favours` : '']
          .filter(Boolean)
          .join(' + ');
        return (
          <div key={g.id} class="goal">
            <div class="goal-title">
              <Icon name="box" size={14} /> {g.title}
            </div>
            {!compact && (advice || <div class="goal-hint muted small">{g.hint}</div>)}
            <div class="goal-row">
              <Bar value={p.have} max={p.need} kind="info" label={`${num(Math.min(p.have, p.need))} / ${num(p.need)}`} />
              {reward && <span class="goal-reward small">{reward}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function RaidLog({ limit = 60 }: { limit?: number }) {
  const sim = game.sim!;
  const filter = ui.logFilter;
  const entries = sim.s.run.log.filter((e) => filter === 'all' || e.kind === filter).slice(-limit).reverse();
  const now = sim.s.tick;
  // With one floor, saying which floor something happened on is just noise.
  const floors = sim.s.run.floors.length > 1;
  return (
    <div class="raidlog">
      <div class="log-filters" role="tablist" aria-label="Filter the log">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} class={`chip ${filter === f.id ? 'on' : ''}`} onClick={() => setUi({ logFilter: f.id })}>
            {f.name}
          </button>
        ))}
      </div>
      <ol class="log-list" aria-live="polite">
        {entries.length === 0 && <li class="muted">Nothing has happened yet. Open the gates.</li>}
        {entries.map((e) => (
          <li key={e.id} class={`log-entry log-${e.kind}`} title={`${clock(Math.max(0, (now - e.tick) / B.TPS))} ago`}>
            <span class="log-icon" aria-hidden="true">
              <Icon name={KIND_ICON[e.kind]} size={15} />
            </span>
            <span class="log-text">
              {floors && e.where && <span class="log-where">{e.where}</span>}
              {e.text}
              {e.result && <span class="log-result"> {e.result}</span>}
            </span>
            <span class="log-nums">
              {e.gold !== undefined && e.gold !== 0 && <span class={e.gold > 0 ? 'gain' : 'loss'}>{e.gold > 0 ? '+' : '−'}{gold(Math.abs(e.gold))}</span>}
              {e.fame !== undefined && e.fame > 0 && <span class="fame-gain">+{num(e.fame)}★</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
