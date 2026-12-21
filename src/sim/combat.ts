import { B, itemDef, tenantDef } from '../data';
import { count, emit, now, secs } from './core';
import { slay } from './deaths';
import type { Cause } from './gear';
import { NEAR } from './grid';
import { skillsOf } from './heroes';
import { settleGrudges } from './regulars';
import { chance, int, range, rnd } from './rng';
import { recoverySeconds, relation } from './tenants';
import type { Hero, Party, Sim, Tenant } from './types';

const POISON_HITS = 3;

const roll = (sim: Sim): number => 0.85 + 0.3 * rnd(sim.s, 'fight');

export const aliveCount = (p: Party): number => p.heroes.reduce((n, h) => n + (h.alive ? 1 : 0), 0);

// ---------------------------------------------------------------------------------------------
// Getting hurt
// ---------------------------------------------------------------------------------------------

/** Returns true if it killed them. */
export function hurtHero(sim: Sim, p: Party, h: Hero, n: number, cause: Cause, how: 'hit' | 'crit' | 'poison'): boolean {
  h.hp -= n;
  const share = h.hp / h.maxHp;
  if (share < h.low) h.low = Math.max(0, share);
  emit(sim, { t: 'hit', side: 'hero', party: p.id, id: h.id, n, how });
  if (h.hp > 0) return false;
  slay(sim, p, h, cause);
  return true;
}

export function poisonHero(h: Hero, perHit: number): void {
  if (perHit > h.dot || h.dotN === 0) h.dot = perHit;
  h.dotN = POISON_HITS;
}

function hurtTenant(sim: Sim, p: Party, t: Tenant, n: number, how: 'hit' | 'crit'): void {
  t.hp -= n;
  emit(sim, { t: 'hit', side: 'tenant', party: p.id, id: t.id, n, how });
  if (t.hp > 0) return;
  t.hp = 0;
  t.ko = now(sim) + secs(recoverySeconds(sim, t));
  t.fight = 0;
  t.sore += 7;
  count(sim, 'tenantKOs');
  emit(sim, { t: 'ko', tenant: t.id, floor: p.floor, cell: p.cell });
  settleGrudges(sim, p, t.id);
  // Whatever was under the mattress.
  p.loot += 0.25 * B.purseBase * B.wealthGrowth ** (t.level - 1);
}

// ---------------------------------------------------------------------------------------------
// A fight, one action at a time
// ---------------------------------------------------------------------------------------------

export function startFight(sim: Sim, p: Party, t: Tenant): void {
  const t0 = now(sim);
  const s = sim.s;
  const flat = p.stuck ? secs(2.5) : 0;
  p.stuck = false;
  p.phase = 'fight';
  p.t0 = t0;
  p.t1 = t0;
  p.foes = [t.id];
  p.helpAt = t0 + secs(B.helpDelay);
  p.facts.fights++;
  p.facts.scare = t.name;
  p.facts.scareCell = p.cell;
  p.facts.scareFloor = p.floor;
  t.fight = p.id;
  for (const h of p.heroes) {
    if (!h.alive) continue;
    const k = skillsOf(h);
    h.next = t0 + flat + secs(k.firstStrike ? 0.2 : k.interval * range(s, 'fight', 0.3, 0.9));
  }
  const def = tenantDef(t.species);
  t.next = t0 + secs(def.skills.firstStrike ? 0.2 : def.interval * range(s, 'fight', 0.4, 0.9));
  p.wake = nextAction(sim, p);
}

function nextAction(sim: Sim, p: Party): number {
  let next = p.helpAt > 0 ? p.helpAt : Infinity;
  for (const h of p.heroes) if (h.alive && h.next < next) next = h.next;
  for (const id of p.foes) {
    const t = sim.tenants.get(id);
    if (t && t.ko === 0 && t.next < next) next = t.next;
  }
  return Math.max(now(sim) + 1, next);
}

/** Neighbours who get on with the defender come round to help. */
function callNeighbours(sim: Sim, p: Party): void {
  const home = sim.tenants.get(p.foes[0] ?? 0);
  if (!home) return;
  const floor = sim.s.run.floors[p.floor]!;
  for (const n of NEAR[home.cell]!) {
    const t = sim.tenants.get(floor.rooms[n]!.tenant);
    if (!t || t.ko > 0 || t.fight > 0 || t.mood < B.helpMood || t.hp < t.maxHp * 0.4) continue;
    const feeling = relation(t.species, home.species);
    const willing = sim.mods.alwaysHelp || feeling > 0 || (feeling === 0 && (sim.mods.add.watch ?? 0) > 0);
    if (!willing) continue;
    t.fight = p.id;
    t.next = now(sim) + secs(1);
    p.foes.push(t.id);
    count(sim, 'helps');
    emit(sim, { t: 'help', tenant: t.id, party: p.id });
  }
}

function heroAct(sim: Sim, p: Party, h: Hero, aura: number): void {
  const s = sim.s;
  const k = skillsOf(h);
  h.next = now(sim) + secs(k.interval);

  if (h.dotN > 0) {
    h.dotN--;
    if (hurtHero(sim, p, h, h.dot, { by: 'poison' }, 'poison')) return;
  }

  if (h.potions.length > 0 && h.hp < h.maxHp * 0.42) {
    const heal = itemDef(h.potions.pop()!).heal ?? 0;
    h.hp = Math.min(h.maxHp, h.hp + heal);
    emit(sim, { t: 'act', side: 'hero', party: p.id, id: h.id, at: h.id, skill: 'drink' });
    emit(sim, { t: 'hit', side: 'hero', party: p.id, id: h.id, n: heal, how: 'heal' });
    return;
  }

  if (k.heal > 0) {
    let worst: Hero | null = null;
    for (const a of p.heroes) if (a.alive && a.hp < a.maxHp * 0.68 && (!worst || a.hp / a.maxHp < worst.hp / worst.maxHp)) worst = a;
    if (worst) {
      const heal = h.atk * k.heal * roll(sim);
      worst.hp = Math.min(worst.maxHp, worst.hp + heal);
      emit(sim, { t: 'act', side: 'hero', party: p.id, id: h.id, at: worst.id, skill: 'heal' });
      emit(sim, { t: 'hit', side: 'hero', party: p.id, id: worst.id, n: heal, how: 'heal' });
      return;
    }
  }

  const foes = p.foes.map((id) => sim.tenants.get(id)).filter((t): t is Tenant => t !== undefined && t.ko === 0);
  const foe = foes[0];
  if (!foe) return;
  const def = tenantDef(foe.species).skills;
  emit(sim, { t: 'act', side: 'hero', party: p.id, id: h.id, at: foe.id, skill: k.cleave > 0 && foes.length > 1 ? 'cleave' : undefined });
  if ((def.dodge ?? 0) > 0 && chance(s, 'fight', def.dodge!)) {
    emit(sim, { t: 'hit', side: 'tenant', party: p.id, id: foe.id, n: 0, how: 'miss' });
    return;
  }
  const crit = k.crit > 0 && chance(s, 'fight', k.crit);
  const rage = k.rage > 0 && h.hp < h.maxHp * 0.5 ? 1 + k.rage : 1;
  const dmg = h.atk * roll(sim) * aura * rage * (crit ? 2 : 1) * (1 - (def.guard ?? 0));
  hurtTenant(sim, p, foe, dmg, crit ? 'crit' : 'hit');
  if (k.cleave > 0) for (const other of foes.slice(1)) if (other.ko === 0) hurtTenant(sim, p, other, dmg * k.cleave, 'hit');
  if (k.lifesteal > 0) h.hp = Math.min(h.maxHp, h.hp + dmg * k.lifesteal);
  if ((def.thorns ?? 0) > 0) hurtHero(sim, p, h, dmg * def.thorns!, causeOf(foe), 'hit');
}

const causeOf = (t: Tenant): Cause => ({ by: 'tenant', id: t.id, name: t.name, species: t.species });

/** Mostly whoever is standing at the front, sometimes whoever is easiest to reach. */
function pickVictim(sim: Sim, p: Party): Hero | undefined {
  const alive = p.heroes.filter((h) => h.alive);
  if (alive.length <= 1) return alive[0];
  const front = alive.filter((h) => skillsOf(h).front);
  const pool = front.length > 0 && chance(sim.s, 'fight', 0.75) ? front : alive;
  return pool[int(sim.s, 'fight', pool.length)];
}

export function tenantAct(sim: Sim, p: Party, t: Tenant): void {
  const s = sim.s;
  const def = tenantDef(t.species);
  const k = def.skills;
  t.next = now(sim) + secs(def.interval);
  const h = pickVictim(sim, p);
  if (!h) return;
  emit(sim, { t: 'act', side: 'tenant', party: p.id, id: t.id, at: h.id });
  const v = skillsOf(h);
  if (v.dodge > 0 && chance(s, 'fight', v.dodge)) {
    emit(sim, { t: 'hit', side: 'hero', party: p.id, id: h.id, n: 0, how: 'miss' });
    return;
  }
  const crit = k.crit !== undefined && chance(s, 'fight', k.crit);
  const home = t.cell === p.cell ? 1 : B.helpScale;
  const raw = t.atk * roll(sim) * home * (crit ? 2 : 1);
  const dmg = raw * (1 - v.guard);
  if (k.lifesteal) t.hp = Math.min(t.maxHp, t.hp + dmg * k.lifesteal);
  if (k.fear) p.nerve = Math.min(0.3, p.nerve + k.fear * 0.35);
  const dead = hurtHero(sim, p, h, dmg, causeOf(t), crit ? 'crit' : 'hit');
  if (!dead) {
    if (k.poison) poisonHero(h, (dmg * k.poison) / POISON_HITS);
    // A slowed hero can be held up, but never locked out entirely.
    if (k.slow && h.next - now(sim) < secs(v.interval * 1.2)) h.next += secs(v.interval * k.slow);
  }
  if (k.cleave) {
    for (const other of p.heroes) if (other.alive && other.id !== h.id) hurtHero(sim, p, other, raw * k.cleave * (1 - skillsOf(other).guard), causeOf(t), 'hit');
  }
}

/** Would they rather be somewhere else? */
export function nerveBreaks(sim: Sim, p: Party): boolean {
  let hp = 0;
  let max = 0;
  let nerve = 0;
  let n = 0;
  for (const h of p.heroes) {
    if (!h.alive) continue;
    hp += h.hp;
    max += h.maxHp;
    nerve += skillsOf(h).nerve;
    n++;
  }
  if (n === 0 || nerve === 0) return false;
  return hp / max < nerve / n + p.nerve && chance(sim.s, 'fight', 0.4);
}

export type FightResult = 'on' | 'won' | 'dead' | 'flee';

export function fightTick(sim: Sim, p: Party): FightResult {
  const t0 = now(sim);
  if (p.helpAt > 0 && t0 >= p.helpAt) {
    p.helpAt = 0;
    callNeighbours(sim, p);
  }
  let aura = 1;
  for (const h of p.heroes) if (h.alive) aura += skillsOf(h).aura;

  for (const h of p.heroes) if (h.alive && h.next <= t0) heroAct(sim, p, h, aura);
  if (aliveCount(p) === 0) return endFight(sim, p, 'dead');
  if (!anyFoe(sim, p)) return endFight(sim, p, 'won');

  let struck = false;
  for (const id of p.foes) {
    const t = sim.tenants.get(id);
    if (t && t.ko === 0 && t.next <= t0) {
      tenantAct(sim, p, t);
      struck = true;
      if (aliveCount(p) === 0) return endFight(sim, p, 'dead');
    }
  }
  if (struck && nerveBreaks(sim, p)) {
    // Turning your back is free for one of you.
    const foe = p.foes.map((id) => sim.tenants.get(id)).find((t) => t !== undefined && t.ko === 0);
    if (foe && !p.heroes.some((h) => h.alive && h.smoke)) tenantAct(sim, p, foe);
    return endFight(sim, p, aliveCount(p) === 0 ? 'dead' : 'flee');
  }
  p.wake = nextAction(sim, p);
  return 'on';
}

const anyFoe = (sim: Sim, p: Party): boolean => p.foes.some((id) => sim.tenants.get(id)?.ko === 0);

/** Everyone who turned up goes home. */
export function endFight(sim: Sim, p: Party, result: FightResult): FightResult {
  for (const id of p.foes) {
    const t = sim.tenants.get(id);
    if (t && t.fight === p.id) t.fight = 0;
  }
  p.foes = [];
  p.helpAt = 0;
  return result;
}
