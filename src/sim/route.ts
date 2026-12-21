import { fixtureDef, heroDef, tenantDef } from '../data';
import { clamp } from './core';
import { NEAR, distances, exitOf, stepTowards } from './grid';
import { mod } from './mods';
import { rnd } from './rng';
import type { Party, Room, Sim } from './types';

interface Mood {
  bait: number;
  lair: number;
  trap: number;
  curiosity: number;
  health: number;
  detect: number;
}

/** What the group as a whole fancies doing next. */
function partyMood(p: Party): Mood {
  const m: Mood = { bait: 0, lair: 0, trap: 0, curiosity: 0, health: 0, detect: 0 };
  let n = 0;
  let hp = 0;
  let max = 0;
  for (const h of p.heroes) {
    if (!h.alive) continue;
    const def = heroDef(h.cls);
    m.bait += def.tastes.bait;
    m.lair += def.tastes.lair;
    m.trap += def.tastes.trap;
    m.curiosity += def.curiosity;
    m.detect = Math.max(m.detect, def.detect ?? 0);
    hp += h.hp;
    max += h.maxHp;
    n++;
  }
  if (n > 0) {
    m.bait /= n;
    m.lair /= n;
    m.trap /= n;
    m.curiosity /= n;
    m.health = hp / max;
  }
  return m;
}

/** Pull of whatever is in a room, as seen from next door. */
function roomPull(sim: Sim, p: Party, cell: number, room: Room, mood: Mood): number {
  if (!room.fix || !room.on) return 0;
  const def = fixtureDef(room.fix);
  let pull = 0;
  for (const h of p.heroes) {
    if (!h.alive || h.regular === 0) continue;
    const fav = sim.s.run.regulars.find((r) => r.id === h.regular)?.fav;
    if (fav && fav[0] === p.floor && fav[1] === cell) pull += 2.5;
  }
  if (def.lure !== undefined && (def.kind !== 'bait' || room.full)) pull += def.lure * mod(sim, 'lure', 1) * Math.max(0.15, mood.bait);
  if (room.tenant > 0) {
    const t = sim.tenants.get(room.tenant);
    if (t && t.ko === 0) {
      const lure = tenantDef(t.species).lure ?? 0;
      pull += lure * mood.bait;
      pull += mood.health > 0.5 ? mood.lair : -2.5;
      if (p.heroes.some((h) => h.alive && h.regular > 0 && sim.s.run.regulars.some((r) => r.id === h.regular && r.grudge === t.id))) pull += 4;
    }
  }
  if (def.kind === 'trap' && room.charges > 0 && mood.detect > 0 && rnd(sim.s, 'world') < mood.detect) pull += mood.trap * 1.6;
  if (def.kind === 'amenity') pull += def.amenity?.heal !== undefined && mood.health < 0.65 ? 3.5 : 0.5;
  return pull;
}

/**
 * Picks the next room. Unexplored rooms, treasure and grudges pull. The exit pulls harder the
 * longer the party has been inside. Returns the exit itself once they've seen enough.
 */
export function chooseNext(sim: Sim, p: Party): number {
  const floor = sim.s.run.floors[p.floor]!;
  const exit = exitOf(floor.zone);
  const mood = partyMood(p);
  if (p.leaving === 0 && p.steps >= mood.curiosity) p.leaving = 1;
  if (p.leaving > 0) return stepTowards(floor, p.cell, p.leaving === 2 ? p.goal : exit);

  const dist = distances(floor, exit);
  const rush = clamp(p.steps / Math.max(1, mood.curiosity), 0, 1);
  let next = -1;
  let top = -Infinity;
  let fresh = false;
  for (const n of NEAR[p.cell]!) {
    const room = floor.rooms[n]!;
    if (!room.dug) continue;
    const seen = (p.seen & (1 << n)) !== 0;
    if (!seen) fresh = true;
    let score = rnd(sim.s, 'world') * 1.5;
    score += seen ? -3 - (n === p.from ? 1.5 : 0) : 2;
    score += (dist[p.cell]! - dist[n]!) * (0.3 + 1.6 * rush);
    if (!seen) score += roomPull(sim, p, n, room, mood);
    if (n === exit) score -= 3 * (1 - rush);
    // Something shiny two rooms away still catches the eye.
    for (const m of NEAR[n]!) {
      if (m === p.cell || (p.seen & (1 << m)) !== 0) continue;
      const far = floor.rooms[m]!;
      if (far.fix && far.on && fixtureDef(far.fix).lure !== undefined) score += roomPull(sim, p, m, far, mood) * 0.3;
    }
    if (score > top) {
      top = score;
      next = n;
    }
  }
  if (!fresh) {
    p.leaving = 1;
    return stepTowards(floor, p.cell, exit);
  }
  return next < 0 ? p.cell : next;
}
