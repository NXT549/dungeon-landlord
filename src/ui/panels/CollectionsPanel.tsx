import { ACHIEVEMENTS, CURIOS, CURIO_SETS, HEROES, TENANTS, zoneAt } from '../../data';
import { game } from '../../app/game';
import { stat } from '../../sim/core';
import { Section, Sprite, Stamp } from '../bits';
import { clock, gold, num } from '../hooks';
import { Icon } from '../Icon';

export function CollectionsPanel() {
  const sim = game.sim!;
  const meta = sim.s.meta;
  const got = meta.achievements.length;
  const life = (key: string): number => meta.stats[key] ?? 0;
  return (
    <div class="panel collections-panel">
      <Section title="Curios" aside={<span class="muted small">odd things heroes leave behind</span>}>
        {CURIO_SETS.map((set) => {
          const list = CURIOS.filter((c) => c.set === set.id);
          const have = list.filter((c) => (meta.curios[c.id] ?? 0) > 0).length;
          const done = have === list.length;
          return (
            <div key={set.id} class={`curio-set ${done ? 'done' : ''}`}>
              <div class="curio-head">
                <b>{set.name}</b>
                <span class="muted small">
                  {zoneAt(set.zone).code} · {have}/{list.length}
                </span>
                {done ? <Stamp kind="good">Complete: {set.bonusText}</Stamp> : <span class="small muted">Complete it for: {set.bonusText}</span>}
              </div>
              <ul class="curios">
                {list.map((c) => {
                  const n = meta.curios[c.id] ?? 0;
                  return (
                    <li key={c.id} class={`curio ${n > 0 ? 'have' : 'missing'}`} title={n > 0 ? c.blurb : 'Not found yet'}>
                      <span class="curio-name">{n > 0 ? c.name : '???'}</span>
                      {n > 0 && <span class="small muted">{c.blurb}</span>}
                      {n > 1 && <span class="small"> ×{n}</span>}
                      <span class="sr-only">{c.rarity === 3 ? 'rare' : c.rarity === 2 ? 'uncommon' : 'common'}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </Section>

      <Section title="Heroes, by class" aside={<span class="muted small">all buildings</span>}>
        <table class="table">
          <thead>
            <tr>
              <th />
              <th>Class</th>
              <th class="num">Lost here</th>
              <th class="num">Got out</th>
            </tr>
          </thead>
          <tbody>
            {HEROES.map((h) => (
              <tr key={h.id}>
                <td>
                  <Sprite id={`hero.${h.id}`} size={28} />
                </td>
                <td>{h.plural}</td>
                <td class="num">{num(life(`kills.${h.id}`))}</td>
                <td class="num">{num(life(`survivors.${h.id}`))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Tenants housed" aside={<span class="muted small">all buildings</span>}>
        <ul class="housed">
          {TENANTS.map((t) => {
            const n = life(`hired.${t.id}`);
            return (
              <li key={t.id} class={n > 0 ? 'have' : 'missing'} title={n > 0 ? t.blurb : 'Never housed'}>
                <Sprite id={`tenant.${t.id}`} size={36} class={n > 0 ? '' : 'silhouette'} />
                <span class="small">{n > 0 ? `${t.plural}: ${num(n)}` : '???'}</span>
                {n > 0 && <span class="small muted">{num(life(`kills.by.${t.id}`))} heroes</span>}
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title={`Achievements (${got}/${ACHIEVEMENTS.length})`}>
        <ul class="achievements">
          {ACHIEVEMENTS.map((a) => {
            const have = meta.achievements.includes(a.id);
            const secret = a.hidden && !have;
            return (
              <li key={a.id} class={`achievement ${have ? 'have' : 'missing'}`}>
                <span aria-hidden="true">{have ? <Icon name="trophy" size={16} /> : '·'}</span>
                <span>
                  <b>{secret ? 'Secret' : a.name}</b>
                  <span class="small muted"> {secret ? 'Keep playing.' : a.desc}</span>
                </span>
                <span class="sr-only">{have ? 'earned' : 'not earned'}</span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Lifetime">
        <dl class="stats">
          <div>
            <dt>Gold earned</dt>
            <dd>{gold(life('goldEarned'))}</dd>
          </div>
          <div>
            <dt>Parties</dt>
            <dd>{num(life('raids'))}</dd>
          </div>
          <div>
            <dt>Heroes lost</dt>
            <dd>{num(life('kills'))}</dd>
          </div>
          <div>
            <dt>Survivors</dt>
            <dd>{num(life('survivors'))}</dd>
          </div>
          <div>
            <dt>Gear resold</dt>
            <dd>{num(life('resold'))}</dd>
          </div>
          <div>
            <dt>Buildings</dt>
            <dd>{meta.runs.length + 1}</dd>
          </div>
          <div>
            <dt>This building</dt>
            <dd>{clock((sim.s.tick - sim.s.run.startedAt) / 10)}</dd>
          </div>
          <div>
            <dt>Raids this building</dt>
            <dd>{num(stat(sim.s, 'raids'))}</dd>
          </div>
        </dl>
      </Section>
    </div>
  );
}
