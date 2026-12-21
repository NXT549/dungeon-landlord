import { BRANCHES, UPGRADES } from '../../data';
import type { AutoId, UpgradeDef } from '../../data/types';
import { game } from '../../app/game';
import { upgradeLevel, upgradePrice, whyNotPermit } from '../../sim/actions';
import { wages } from '../../sim/economy';
import { upgradeOpen } from '../../sim/progress';
import { onDuty, roundSeconds } from '../../sim/staff';
import { Buy, Section, Stamp } from '../bits';
import { act } from '../control';
import { clock, gold } from '../hooks';
import { Tip, linesOf } from '../Tip';

function StaffSwitch({ job }: { job: AutoId }) {
  const sim = game.sim!;
  const on = onDuty(sim, job) || (job === 'gates' && !sim.s.run.staffOff.includes(job));
  return (
    <label class="toggle small">
      <input type="checkbox" checked={!sim.s.run.staffOff.includes(job)} onChange={(e) => act({ do: 'staff', job, on: (e.target as HTMLInputElement).checked }, true)} />
      <span>{on ? 'On duty' : 'Off duty'}</span>
    </label>
  );
}

function Permit({ u }: { u: UpgradeDef }) {
  const sim = game.sim!;
  const lvl = upgradeLevel(sim, u.id);
  const maxed = lvl >= u.max;
  const price = upgradePrice(sim, u.id);
  const why = whyNotPermit(sim, u.id);
  return (
    <div class={`card permit ${maxed ? 'maxed' : ''}`}>
      <div class="permit-head">
        <span class="card-title">{u.name}</span>
        <span class="pips" aria-label={`Level ${lvl} of ${u.max}`}>
          {Array.from({ length: u.max }, (_, i) => (
            <span key={i} class={`pip ${i < lvl ? 'on' : ''}`} aria-hidden="true" />
          ))}
          <span class="small muted">
            {lvl}/{u.max}
          </span>
        </span>
      </div>
      <div class="card-text">{u.desc}</div>
      <div class="card-text small muted">{u.blurb}</div>
      <div class="row-actions">
        {maxed ? (
          <Stamp kind="good">Fully approved</Stamp>
        ) : (
          <Buy small cost={price} why={why} onClick={() => act({ do: 'permit', id: u.id })}>
            {lvl === 0 ? (u.auto ? 'Hire' : 'Approve') : 'Improve'}
          </Buy>
        )}
        {u.auto && lvl > 0 && (
          <>
            <StaffSwitch job={u.auto} />
            <span class="small muted">every {clock(roundSeconds(sim, u.auto, lvl))}</span>
          </>
        )}
      </div>
    </div>
  );
}

export function UpgradesPanel() {
  const sim = game.sim!;
  const hidden = UPGRADES.filter((u) => !upgradeOpen(sim, u)).length;
  const pay = wages(sim);
  return (
    <div class="panel upgrades-panel">
      <p class="muted small">
        Planning permits, approved in exchange for gold. Staff remove chores, and get paid every minute
        {pay > 0 && (
          <Tip body={() => ({ title: 'Wages', lines: linesOf((l) => wages(sim, l)) })}>
            <span> ({gold(pay)}/min now)</span>
          </Tip>
        )}
        .
      </p>
      {BRANCHES.map((b) => {
        const list = UPGRADES.filter((u) => u.branch === b.id && upgradeOpen(sim, u));
        if (list.length === 0) return null;
        return (
          <Section key={b.id} title={b.name} aside={<span class="muted small">{b.blurb}</span>}>
            <div class="card-list">
              {list.map((u) => (
                <Permit key={u.id} u={u} />
              ))}
            </div>
          </Section>
        );
      })}
      {hidden > 0 && <p class="muted small">{hidden} more permits are still being drafted. They turn up as the dungeon grows.</p>}
    </div>
  );
}
