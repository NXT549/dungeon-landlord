import { ACHIEVEMENTS, CURIOS, CURIO_SETS, PERKS, UPGRADES, charterDef } from '../data';
import type { Effect, StatKey } from '../data/types';
import type { GameState, Line, Mods, Sim } from './types';

/** Each achievement adds this much to all income. */
export const ACHIEVEMENT_BONUS = 0.01;

/** Adds up everything that changes a stat. Rebuilt whenever something is bought, earned or ends. */
export function buildMods(s: GameState): Mods {
  const m: Mods = { mul: {}, add: {}, src: {}, auto: {}, banKinds: [], banItems: [], deathFame: 0, alwaysHelp: false };

  const note = (stat: StatKey, line: Line): void => {
    (m.src[stat] ??= []).push(line);
  };
  const apply = (label: string, effects: readonly Effect[], lvl = 1): void => {
    for (const e of effects) {
      if (e.pct !== undefined || e.mul !== undefined) {
        const factor = e.pct !== undefined ? Math.max(0.1, 1 + e.pct * lvl) : e.mul! ** lvl;
        m.mul[e.stat] = (m.mul[e.stat] ?? 1) * factor;
        note(e.stat, { label, op: 'x', value: factor });
      }
      if (e.add !== undefined) {
        m.add[e.stat] = (m.add[e.stat] ?? 0) + e.add * lvl;
        note(e.stat, { label, op: '+', value: e.add * lvl });
      }
    }
  };

  for (const u of UPGRADES) {
    const lvl = s.run.upgrades[u.id] ?? 0;
    if (lvl === 0) continue;
    if (u.effects) apply(u.max > 1 ? `${u.name} ${lvl}` : u.name, u.effects, lvl);
    if (u.auto) m.auto[u.auto] = lvl;
  }
  for (const p of PERKS) {
    const lvl = s.meta.perks[p.id] ?? 0;
    if (lvl > 0 && p.effects) apply(`${p.name}${p.max > 1 ? ` ${lvl}` : ''} (perk)`, p.effects, lvl);
  }

  const charter = charterDef(s.run.charter);
  apply(`Charter: ${charter.name}`, charter.effects);
  m.banKinds = charter.bans?.kinds ?? [];
  m.banItems = charter.bans?.items ?? [];
  m.deathFame = charter.deathFame ?? 0;
  m.alwaysHelp = charter.alwaysHelp ?? false;

  for (const set of CURIO_SETS) {
    if (CURIOS.every((c) => c.set !== set.id || (s.meta.curios[c.id] ?? 0) > 0)) apply(`Set: ${set.name}`, set.bonus);
  }
  const earned = ACHIEVEMENTS.reduce((n, a) => n + (s.meta.achievements.includes(a.id) ? 1 : 0), 0);
  if (earned > 0) apply(`Achievements (${earned})`, [{ stat: 'goldGain', pct: ACHIEVEMENT_BONUS }], earned);
  for (const b of s.run.boosts) apply(b.label, b.effects);

  return m;
}

export function refreshMods(sim: Sim): void {
  sim.mods = buildMods(sim.s);
}

/** Applies every modifier for `stat` to `base`: additions first, then multipliers. */
export function mod(sim: Sim, stat: StatKey, base: number, lines?: Line[]): number {
  if (lines) lines.push(...(sim.mods.src[stat] ?? []));
  return (base + (sim.mods.add[stat] ?? 0)) * (sim.mods.mul[stat] ?? 1);
}
