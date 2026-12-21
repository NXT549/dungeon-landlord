import { B, itemDef } from '../data';
import { NICKNAMES, SHORT_NAMES, TALES } from '../data/flavour';
import { best, count, fill, newId } from './core';
import { mod } from './mods';
import { pick, range } from './rng';
import type { Gear, Line, Sim } from './types';

export type Cause = { by: 'trap'; fix: string } | { by: 'tenant'; id: number; name: string; species: string } | { by: 'poison' };

export function makeGear(sim: Sim, item: string): Gear {
  return { id: newId(sim), item, cond: 1, owners: 0, sales: 0, earned: 0, tales: [], nick: '' };
}

export const gearName = (g: Gear): string => g.nick || itemDef(g.item).name;

/** How much better a piece works than a plain new one. Wear hurts it, a reputation helps. */
export const gearPower = (g: Gear): number => (0.6 + 0.4 * g.cond) * (1 + Math.min(0.5, 0.06 * Math.max(0, g.owners - B.infamyAt + 1)));

/** Fair price of a second-hand piece. */
export function gearValue(sim: Sim, g: Gear, lines?: Line[]): number {
  const def = itemDef(g.item);
  const worn = 0.3 + 0.6 * g.cond;
  lines?.push({ label: `${def.name}, new`, op: '=', value: def.price, as: 'g' });
  lines?.push({ label: `Second-hand, ${Math.round(g.cond * 100)}% condition`, op: 'x', value: worn });
  let value = def.price * worn;
  if (g.owners >= B.infamyAt) {
    const fame = 1 + mod(sim, 'infamy', B.infamyBonus) * (g.owners - B.infamyAt + 1);
    lines?.push({ label: `${g.owners} late owners`, op: 'x', value: fame });
    value *= fame;
  }
  return mod(sim, 'gearValue', value, lines);
}

export const scrapValue = (sim: Sim, g: Gear): number => gearValue(sim, g) * B.scrapValue;

/** What it costs to bring a piece back to full condition. */
export const restoreCost = (g: Gear): number => itemDef(g.item).price * (1 - g.cond) * B.restoreCost;

/** Its owner has no further use for it. Adds wear, a story, and eventually a name. */
export function inherit(sim: Sim, g: Gear, owner: string, cause: Cause, fixtureName: string): Gear {
  const s = sim.s;
  const wear = range(s, 'world', B.wearPerDeath[0], B.wearPerDeath[1]) * mod(sim, 'wear', 1);
  g.cond = Math.max(0, g.cond - wear);
  g.owners++;
  const lines = TALES[cause.by];
  g.tales.push(fill(pick(s, 'text', lines), { h: owner, f: fixtureName, t: cause.by === 'tenant' ? cause.name : '' }));
  if (g.tales.length > 4) g.tales.shift();
  count(sim, 'gearFound');
  best(sim, 'best.owners', g.owners);
  if (g.owners === B.infamyAt && !g.nick) {
    g.nick = fill(pick(s, 'text', NICKNAMES), { i: SHORT_NAMES[g.item] ?? 'Thing' });
    count(sim, 'infamous');
  }
  return g;
}
