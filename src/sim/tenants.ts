import { B, NEED_TEXT, TENANTS, TRAITS, fixtureDef, tenantDef, traitDef, zoneAt } from '../data';
import type { NeedId, RoomTag, TenantDef } from '../data/types';
import { TENANT_EVICTED, TENANT_IN, TENANT_LEFT, TENANT_NOTICE } from '../data/flavour';
import { best, clamp, count, emit, fill, log, newId, now, secs } from './core';
import { NEAR } from './grid';
import { mod } from './mods';
import { chance, int, pick, range, weighted } from './rng';
import type { Applicant, Floor, Line, Result, Room, Sim, Tenant } from './types';

export function indexTenants(sim: Sim): void {
  sim.tenants = new Map(sim.s.run.tenants.map((t) => [t.id, t]));
}

export const roomOf = (sim: Sim, t: { floor: number; cell: number }): Room => sim.s.run.floors[t.floor]!.rooms[t.cell]!;

// ---------------------------------------------------------------------------------------------
// Getting on with people
// ---------------------------------------------------------------------------------------------

const matches = (list: readonly string[], def: TenantDef): boolean => list.some((x) => x === def.id || def.tags.includes(x));

/** How `a` feels about living next to `b`: 1 likes, -1 hates, 0 nods in the corridor. */
export function relation(a: string, b: string): -1 | 0 | 1 {
  const me = tenantDef(a);
  const them = tenantDef(b);
  if (matches(me.hates, them)) return -1;
  if (matches(me.likes, them)) return 1;
  return 0;
}

/** Tags a room has from its floor, its neighbours and any flooding. */
export function roomTags(sim: Sim, floorIndex: number, cell: number): Set<RoomTag> {
  const floor = sim.s.run.floors[floorIndex]!;
  const tags = new Set<RoomTag>(zoneAt(floor.zone).tags);
  for (const n of NEAR[cell]!) {
    const room = floor.rooms[n]!;
    if (!room.fix || !room.on) continue;
    const gives = fixtureDef(room.fix).amenity?.gives;
    if (gives) tags.add(gives);
    if (room.flood > 0) tags.add('damp');
  }
  if (floor.rooms[cell]!.flood > 0) tags.add('damp');
  return tags;
}

function nearFixture(floor: Floor, cell: number, kind: 'bait' | 'trap'): boolean {
  return NEAR[cell]!.some((n) => {
    const fix = floor.rooms[n]!.fix;
    return fix !== '' && fixtureDef(fix).kind === kind;
  });
}

export function needMet(sim: Sim, floorIndex: number, cell: number, need: NeedId): boolean {
  const floor = sim.s.run.floors[floorIndex]!;
  const lodgers = NEAR[cell]!.filter((n) => floor.rooms[n]!.tenant > 0).length;
  switch (need) {
    case 'quiet':
      return lodgers <= 1 && !roomTags(sim, floorIndex, cell).has('loud');
    case 'company':
      return lodgers >= 1;
    case 'treasure':
      return nearFixture(floor, cell, 'bait');
    case 'traps':
      return nearFixture(floor, cell, 'trap');
    case 'space':
      return NEAR[cell]!.filter((n) => floor.rooms[n]!.dug).length >= 3;
    default:
      return roomTags(sim, floorIndex, cell).has(need);
  }
}

export function needsOf(t: { species: string; traits: string[] }): { id: NeedId; weight: number }[] {
  const needs = [...tenantDef(t.species).needs];
  for (const id of t.traits) {
    const extra = traitDef(id).need;
    if (extra && !needs.some((n) => n.id === extra.id)) needs.push(extra);
  }
  return needs;
}

/** The happiness a tenant is drifting towards, with every reason why. */
export function moodTarget(sim: Sim, t: Tenant, lines?: Line[]): number {
  const floor = sim.s.run.floors[t.floor]!;
  const room = floor.rooms[t.cell]!;
  let mood = 50;
  const add = (label: string, value: number): void => {
    if (Math.abs(value) < 0.5) return;
    mood += value;
    lines?.push({ label, op: '+', value });
  };
  lines?.push({ label: 'Has a roof', op: '=', value: 50 });

  for (const need of needsOf(t)) {
    const met = needMet(sim, t.floor, t.cell, need.id);
    add(met ? NEED_TEXT[need.id]!.met : NEED_TEXT[need.id]!.unmet, met ? need.weight : -need.weight * 0.7);
  }

  const hatred = mod(sim, 'hatred', 1);
  for (const n of NEAR[t.cell]!) {
    const id = floor.rooms[n]!.tenant;
    const other = id > 0 ? sim.tenants.get(id) : undefined;
    if (!other || other.id === t.id) continue;
    const r = relation(t.species, other.species);
    if (r > 0) add(`Likes living by ${other.name}`, 9);
    if (r < 0) add(`Can’t stand ${other.name}`, -14 * hatred);
    for (const id2 of other.traits) {
      const v = traitDef(id2).neighbours ?? 0;
      if (v !== 0) add(`${other.name}: ${traitDef(id2).name}`, v < 0 ? v * hatred : v);
    }
  }

  for (const id of t.traits) add(traitDef(id).name, traitDef(id).mood ?? 0);
  for (const r of floor.rooms) {
    if (!r.fix || !r.on) continue;
    const def = fixtureDef(r.fix);
    if (def.amenity?.mood) add(def.name, def.amenity.mood * (1 + 0.15 * (r.lvl - 1)));
  }
  for (const other of sim.s.run.tenants) {
    if (other.floor !== t.floor || other.id === t.id) continue;
    for (const id of other.traits) add(`${other.name} speaks up for everyone`, traitDef(id).floorMood ?? 0);
  }
  add(t.rent > t.offered ? 'Rent went up' : 'Rent went down', t.rent > t.offered ? -(t.rent - t.offered) * 190 : (t.offered - t.rent) * 110);
  add('Nicer lair', Math.min(12, 2 * (room.lvl - 1)));
  add('Beaten up lately', -Math.min(22, t.sore));
  add('Good day at work', Math.min(14, t.glee));
  if (room.flood > 0 && !needsOf(t).some((n) => n.id === 'damp')) add('Ankle-deep in water', -20);
  const perks = mod(sim, 'happiness', 0);
  add('Landlord’s efforts', perks);
  return clamp(mood, 0, 100);
}

// ---------------------------------------------------------------------------------------------
// Numbers
// ---------------------------------------------------------------------------------------------

const traitSum = (t: { traits: string[] }, key: 'hp' | 'atk' | 'xp' | 'recovery'): number =>
  t.traits.reduce((sum, id) => sum + (traitDef(id)[key] ?? 0), 0);

export const moodFight = (mood: number): number => 0.78 + 0.0044 * mood;
export const moodRent = (mood: number): number => 0.6 + 0.0062 * mood;

export function levelCap(sim: Sim, floor: number, room: Room): number {
  return Math.round(zoneAt(sim.s.run.floors[floor]!.zone).baseLevel + 2 + B.lairLevels * room.lvl + mod(sim, 'lairLevel', 0));
}

export function tenantHp(sim: Sim, t: Tenant, lines?: Line[]): number {
  const base = tenantDef(t.species).hp * B.powerGrowth ** (t.level - 1);
  lines?.push({ label: `Level ${t.level} ${tenantDef(t.species).name}`, op: '=', value: base });
  const traits = 1 + traitSum(t, 'hp');
  if (traits !== 1) lines?.push({ label: 'Traits', op: 'x', value: traits });
  const lair = 1 + 0.06 * (roomOf(sim, t).lvl - 1);
  if (lair !== 1) lines?.push({ label: `Lair level ${roomOf(sim, t).lvl}`, op: 'x', value: lair });
  return mod(sim, 'tenantHp', base * traits * lair, lines);
}

export function tenantAtk(sim: Sim, t: Tenant, lines?: Line[]): number {
  const base = tenantDef(t.species).atk * B.powerGrowth ** (t.level - 1);
  lines?.push({ label: `Level ${t.level} ${tenantDef(t.species).name}`, op: '=', value: base });
  const traits = 1 + traitSum(t, 'atk');
  if (traits !== 1) lines?.push({ label: 'Traits', op: 'x', value: traits });
  lines?.push({ label: `Mood ${Math.round(t.mood)}`, op: 'x', value: moodFight(t.mood) });
  return mod(sim, 'tenantAtk', base * traits * moodFight(t.mood), lines);
}

/** Share of each purse that reaches you. */
export function rentShare(sim: Sim, t: Tenant, lines?: Line[]): number {
  lines?.push({ label: 'Agreed rent', op: '=', value: t.rent, as: '%' });
  lines?.push({ label: `Mood ${Math.round(t.mood)}`, op: 'x', value: moodRent(t.mood) });
  return clamp(mod(sim, 'rent', t.rent * moodRent(t.mood), lines), 0, 0.95);
}

export const xpNeeded = (sim: Sim, t: Tenant): number =>
  B.xpBase * B.xpGrowth ** Math.max(0, t.level - zoneAt(sim.s.run.floors[t.floor]!.zone).baseLevel);

export function refreshTenant(sim: Sim, t: Tenant): void {
  const before = t.maxHp;
  t.maxHp = tenantHp(sim, t);
  t.atk = tenantAtk(sim, t);
  if (before > 0) t.hp = Math.min(t.maxHp, t.hp * (t.maxHp / before));
  else t.hp = t.maxHp;
}

export function giveXp(sim: Sim, t: Tenant, amount: number): void {
  const cap = levelCap(sim, t.floor, roomOf(sim, t));
  if (t.level >= cap) return;
  t.xp += amount * mod(sim, 'tenantXp', 1) * (1 + traitSum(t, 'xp'));
  let need = xpNeeded(sim, t);
  while (t.xp >= need && t.level < cap) {
    t.xp -= need;
    t.level++;
    need = xpNeeded(sim, t);
    refreshTenant(sim, t);
    emit(sim, { t: 'level', tenant: t.id });
    best(sim, 'best.tenant', t.level);
  }
  if (t.level >= cap) t.xp = 0;
}

// ---------------------------------------------------------------------------------------------
// Applicants
// ---------------------------------------------------------------------------------------------

export function tenantUnlocked(sim: Sim, def: TenantDef): boolean {
  if (def.zone >= sim.s.run.floors.length) return false;
  if (def.perk && (sim.s.meta.perks[def.perk] ?? 0) === 0) return false;
  return true;
}

export function makeApplicant(sim: Sim, boost = 0): Applicant {
  const s = sim.s;
  const floors = s.run.floors.length;
  // Most people want the newest address.
  const target = weighted(s, 'world', s.run.floors.map((_, i) => i), (i) => 1 + i * 1.4 + (i === floors - 1 ? 1.5 : 0));
  const pool = TENANTS.filter((d) => tenantUnlocked(sim, d) && d.zone <= target);
  const def = weighted(s, 'world', pool, (d) => (d.zone === target ? 4 : d.zone === target - 1 ? 1.6 : 0.8));
  const level = Math.round(zoneAt(target).baseLevel + int(s, 'world', 3) + mod(sim, 'listingLevel', 0) + boost);
  const traits: string[] = [];
  const n = chance(s, 'world', 0.3) ? 2 : chance(s, 'world', 0.85) ? 1 : 0;
  while (traits.length < n) {
    const trait = weighted(s, 'world', TRAITS, (x) => (traits.includes(x.id) ? 0 : x.weight)).id;
    if (!traits.includes(trait)) traits.push(trait);
  }
  const rentTrait = traits.reduce((sum, id) => sum + (traitDef(id).rent ?? 0), 0);
  const used = new Set([...s.run.tenants.map((t) => t.name), ...s.run.applicants.map((a) => a.name)]);
  const fresh = def.names.filter((name) => !used.has(name));
  return {
    id: newId(sim),
    name: pick(s, 'text', fresh.length > 0 ? fresh : def.names),
    species: def.id,
    level,
    traits,
    rent: clamp(Math.round((range(s, 'world', def.rent[0], def.rent[1]) + rentTrait) * 100) / 100, 0.1, 0.9),
    previous: pick(s, 'text', def.previous),
    reason: pick(s, 'text', def.reasons),
    expires: now(sim) + secs(B.listingSeconds * 5),
  };
}

export const listingSlots = (sim: Sim): number => Math.round(mod(sim, 'listingSlots', B.listingSlots));

export function listingsTick(sim: Sim): void {
  const run = sim.s.run;
  if (run.unlocked['tab.tenants'] === undefined) return;
  const t = now(sim);
  if (run.applicants.some((a) => a.expires <= t)) run.applicants = run.applicants.filter((a) => a.expires > t);
  if (run.applicants.length < listingSlots(sim) && t >= run.listingAt) {
    run.applicants.push(makeApplicant(sim));
    run.listingAt = t + secs(B.listingSeconds / mod(sim, 'listingSpeed', 1));
  }
}

/** A stand-in tenant, for showing how someone would feel about a room before they move in. */
export function asTenant(sim: Sim, a: Applicant, floor: number, cell: number): Tenant {
  const t: Tenant = {
    id: a.id, name: a.name, species: a.species, level: a.level, xp: 0, traits: a.traits, rent: a.rent, offered: a.rent, floor, cell,
    hp: 0, maxHp: 0, atk: 0, mood: B.moodStart, target: B.moodStart, ko: 0, fight: 0, next: 0, kills: 0, paid: 0, sore: 0, glee: 0, since: now(sim), notice: 0,
  };
  t.level = Math.min(t.level, levelCap(sim, floor, sim.s.run.floors[floor]!.rooms[cell]!));
  return t;
}

export function hire(sim: Sim, applicantId: number, floor: number, cell: number): Result {
  const run = sim.s.run;
  const a = run.applicants.find((x) => x.id === applicantId);
  if (!a) return { ok: false, why: 'They’ve found somewhere else.' };
  const room = run.floors[floor]?.rooms[cell];
  if (!room || room.fix !== 'lair') return { ok: false, why: 'Tenants need a Lair.' };
  if (room.tenant > 0) return { ok: false, why: 'Somebody already lives there.' };
  const t = asTenant(sim, a, floor, cell);
  run.applicants = run.applicants.filter((x) => x.id !== a.id);
  run.tenants.push(t);
  room.tenant = t.id;
  indexTenants(sim);
  t.target = moodTarget(sim, t);
  refreshTenant(sim, t);
  count(sim, 'hired');
  count(sim, `hired.${t.species}`);
  best(sim, 'best.tenant', t.level);
  log(sim, 'tenant', fill(pick(sim.s, 'text', TENANT_IN), { t: t.name }), { where: zoneAt(floor).code });
  emit(sim, { t: 'movein', tenant: t.id });
  return { ok: true };
}

export function removeTenant(sim: Sim, t: Tenant): void {
  const run = sim.s.run;
  roomOf(sim, t).tenant = 0;
  run.tenants = run.tenants.filter((x) => x.id !== t.id);
  for (const p of run.parties) p.foes = p.foes.filter((id) => id !== t.id);
  indexTenants(sim);
  emit(sim, { t: 'moveout', floor: t.floor, cell: t.cell });
}

/** Compensation owed for an eviction. Free if they were already leaving. */
export function evictionCost(t: Tenant): number {
  if (t.notice > 0) return 0;
  const z = zoneAt(t.floor);
  const clause = t.traits.reduce((n, id) => n * (traitDef(id).evict ?? 1), 1);
  return z.ticket * 1.5 * clause * (1 + 0.04 * (t.level - z.baseLevel));
}

export function announceEviction(sim: Sim, t: Tenant): void {
  count(sim, 'evicted');
  log(sim, 'tenant', fill(pick(sim.s, 'text', TENANT_EVICTED), { t: t.name }), { where: zoneAt(t.floor).code });
}

/** Seconds a beaten tenant spends in bed. */
export function recoverySeconds(sim: Sim, t: Tenant): number {
  const speed = mod(sim, 'recovery', 1) * (tenantDef(t.species).recovery ?? 1) * (1 + traitSum(t, 'recovery'));
  return B.recoverSeconds / speed;
}

const ROUND = 5;
/** Nobody is watching moods while you're out, so they're worked out a third as often, in bigger steps. */
const OFFLINE_ROUND = 15;

/** Moods, healing and notices. Each tenant is looked at once every five seconds, in turn. */
export function tenantsTick(sim: Sim, second: number): void {
  const run = sim.s.run;
  const t0 = now(sim);
  for (let i = 0; i < run.tenants.length; i++) {
    const t = run.tenants[i]!;
    if (t.ko > 0 && t0 >= t.ko) {
      t.ko = 0;
      t.hp = t.maxHp;
    } else if (t.ko === 0 && t.fight === 0 && t.hp < t.maxHp) t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.07);
    const round = sim.offline ? OFFLINE_ROUND : ROUND;
    if (i % round !== second % round) continue;

    // Bruises and good days fade by 6% every five seconds, however often we look.
    const fade = 0.94 ** (round / ROUND);
    t.sore *= fade;
    t.glee *= fade;
    t.target = moodTarget(sim, t);
    const step = B.moodDrift * round;
    t.mood = t.mood < t.target ? Math.min(t.target, t.mood + step) : Math.max(t.target, t.mood - step);
    refreshTenant(sim, t);

    if (t.mood < B.moodNotice && t.target < B.moodNotice) {
      if (t.notice === 0) {
        t.notice = t0 + secs(B.noticeSeconds);
        log(sim, 'tenant', fill(pick(sim.s, 'text', TENANT_NOTICE), { t: t.name }), { where: zoneAt(t.floor).code });
      } else if (t0 >= t.notice && t.fight === 0) {
        count(sim, 'movedOut');
        log(sim, 'tenant', fill(pick(sim.s, 'text', TENANT_LEFT), { t: t.name }), { where: zoneAt(t.floor).code });
        removeTenant(sim, t);
        return;
      }
    } else if (t.notice > 0 && t.target >= B.moodNotice + 5) t.notice = 0;
  }
}
