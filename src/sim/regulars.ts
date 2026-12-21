import { B, fixtureDef, tenantDef } from '../data';
import { best, log, newId, now, secs } from './core';
import { guildLevel } from './heroes';
import { chance, pick } from './rng';
import type { Hero, Party, Regular, Sim } from './types';

/** Somebody who has been before and fancies another go. */
export function callRegular(sim: Sim): Regular | null {
  const run = sim.s.run;
  if (run.regulars.length === 0 || !chance(sim.s, 'spawn', B.regularChance)) return null;
  const ready = run.regulars.filter((r) => !r.here && now(sim) - r.last > secs(70));
  return ready.length > 0 ? pick(sim.s, 'spawn', ready) : null;
}

const roomName = (sim: Sim, floor: number, cell: number): string => {
  const room = sim.s.run.floors[floor]!.rooms[cell]!;
  const t = room.tenant > 0 ? sim.tenants.get(room.tenant) : undefined;
  return t ? `${t.name}’s place` : room.fix ? `the ${fixtureDef(room.fix).name}` : 'a nice bit of corridor';
};

/** A survivor goes home with memories, some of them good. */
export function rememberVisit(sim: Sim, p: Party, h: Hero, stars: number, fame: number): void {
  const run = sim.s.run;
  let r = run.regulars.find((x) => x.id === h.regular);
  if (!r) {
    if (p.kind !== 'normal' || run.regulars.length >= B.regularCap || !chance(sim.s, 'world', stars >= 3.5 ? 0.3 : 0.12)) return;
    r = {
      id: newId(sim), name: h.name, cls: h.cls, level: h.level, visits: 0, survived: 0, lost: 0, fame: 0, spent: 0,
      fav: null, favFix: '', grudge: 0, grudgeName: '', weapon: null, armor: null, trinket: null, last: 0, here: false,
    };
    run.regulars.push(r);
  }
  r.visits++;
  r.survived++;
  r.level = Math.max(r.level, Math.min(h.level + 1, Math.ceil(guildLevel(sim)) + 3));
  r.lost += p.lost;
  r.fame += fame;
  r.spent += p.earned / p.heroes.length;
  r.weapon = h.weapon;
  r.armor = h.armor;
  r.trinket = h.trinket;
  r.last = now(sim);
  r.here = false;
  if (p.facts.scareCell >= 0 && stars >= 3.5) {
    r.fav = [p.facts.scareFloor, p.facts.scareCell];
    r.favFix = roomName(sim, p.facts.scareFloor, p.facts.scareCell);
  }
  const killer = sim.tenants.get(p.facts.killer);
  if (killer && p.lost > 0 && r.grudge === 0) {
    r.grudge = killer.id;
    r.grudgeName = `${killer.name} the ${tenantDef(killer.species).name}`;
    if (r.visits >= 2) log(sim, 'news', `${r.name} has sworn revenge on ${killer.name}. They’ve written it in their diary.`);
  }
  best(sim, 'best.visits', r.visits);
}

/** Old scores get settled when the tenant in question is laid out. */
export function settleGrudges(sim: Sim, p: Party, tenant: number): void {
  for (const h of p.heroes) {
    if (!h.alive || h.regular === 0) continue;
    const r = sim.s.run.regulars.find((x) => x.id === h.regular);
    if (!r || r.grudge !== tenant) continue;
    log(sim, 'news', `${r.name} has settled the score with ${r.grudgeName}. They feel oddly empty.`);
    r.grudge = 0;
    r.grudgeName = '';
  }
}

export function leaveQueue(sim: Sim, p: Party): void {
  for (const h of p.heroes) {
    const r = h.regular > 0 ? sim.s.run.regulars.find((x) => x.id === h.regular) : undefined;
    if (r) {
      r.here = false;
      r.last = now(sim);
    }
  }
}
