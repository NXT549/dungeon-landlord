import { B, REGIONS, RIVALS, TERRAIN_BONUS, perkDef, regionDef, upgradeDef } from '../data';
import type { Effect, StatKey } from '../data/types';
import type { GameState, Line, Mods, Sim } from './types';

function apply(m: Mods, label: string, e: Effect): void {
  const lines = (m.src[e.stat] ??= []);
  if (e.mul !== undefined) {
    m.mul[e.stat] = (m.mul[e.stat] ?? 1) * e.mul;
    lines.push({ label, op: 'x', value: e.mul });
  }
  if (e.add !== undefined) {
    m.add[e.stat] = (m.add[e.stat] ?? 0) + e.add;
    lines.push({ label, op: '+', value: e.add });
  }
}

/** Adds up everything that changes a stat. Rebuilt whenever something is bought. */
export function buildMods(s: GameState): Mods {
  const m: Mods = { mul: {}, add: {}, src: {} };
  for (const id of s.run.upgrades) {
    const u = upgradeDef(id);
    for (const e of u.effects) apply(m, u.name, e);
  }
  const { crowns, perks, achievements } = s.meta;
  if (crowns > 0) apply(m, `${crowns} Crowns`, { stat: 'profit', mul: 1 + B.crownProfit * crowns });
  if (achievements.length > 0) apply(m, 'Achievements', { stat: 'profit', mul: 1 + B.achievementProfit * achievements.length });
  for (const id of perks) {
    const p = perkDef(id);
    for (const e of p.effects ?? []) apply(m, p.name, e);
  }
  const held = s.run.regions;
  if (held.length > 0) apply(m, held.length === 1 ? '1 region' : `${held.length} regions`, { stat: 'profit', mul: B.regionProfit ** held.length });
  for (const id of held) {
    const r = regionDef(id);
    for (const e of TERRAIN_BONUS[r.terrain].effects) apply(m, r.name, e);
  }
  for (const rival of RIVALS) {
    const theirs = REGIONS.filter((r) => r.owner === rival.id);
    if (rival.id !== 'you' && theirs.every((r) => held.includes(r.id))) apply(m, `${rival.name} is yours`, { stat: 'profit', mul: B.provinceProfit });
  }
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
