import { ACHIEVEMENTS, FIXTURES, GOALS, ITEMS, TIPS, UNLOCKS, UPGRADES } from '../data';
import type { Condition, GoalDef, Reward, TipDef, UpgradeDef } from '../data/types';
import { emit, log, now, stat } from './core';
import { addFame, earn, runMinutes } from './economy';
import { refreshMods } from './mods';
import type { Sim } from './types';

export const builtRooms = (sim: Sim): number => sim.s.run.floors.reduce((n, f) => n + f.rooms.filter((r) => r.fix !== '').length, 0);

/** Whether a condition holds right now. */
export function test(sim: Sim, c: Condition): boolean {
  if ('run' in c) return stat(sim.s, c.run) >= c.gte;
  if ('life' in c) return (sim.s.meta.stats[c.life] ?? 0) >= c.gte;
  if ('fame' in c) return sim.s.run.peakFame >= c.fame;
  if ('gold' in c) return sim.s.run.gold >= c.gold;
  if ('floors' in c) return sim.s.run.floors.length >= c.floors;
  if ('rooms' in c) return builtRooms(sim) >= c.rooms;
  if ('tenants' in c) return sim.s.run.tenants.length >= c.tenants;
  if ('minutes' in c) return runMinutes(sim) >= c.minutes;
  if ('upgrade' in c) return (sim.s.run.upgrades[c.upgrade] ?? 0) >= (c.lvl ?? 1);
  if ('perk' in c) return (sim.s.meta.perks[c.perk] ?? 0) > 0;
  if ('goal' in c) return sim.s.run.goals.includes(c.goal);
  if ('unlocked' in c) return sim.s.run.unlocked[c.unlocked] !== undefined;
  if ('all' in c) return c.all.every((x) => test(sim, x));
  return c.any.some((x) => test(sim, x));
}

/** How far along a condition is, for progress bars. Combined conditions show their slowest part. */
export function progressOf(sim: Sim, c: Condition): { have: number; need: number } {
  if ('run' in c) return { have: stat(sim.s, c.run), need: c.gte };
  if ('life' in c) return { have: sim.s.meta.stats[c.life] ?? 0, need: c.gte };
  if ('fame' in c) return { have: sim.s.run.peakFame, need: c.fame };
  if ('gold' in c) return { have: sim.s.run.gold, need: c.gold };
  if ('floors' in c) return { have: sim.s.run.floors.length, need: c.floors };
  if ('rooms' in c) return { have: builtRooms(sim), need: c.rooms };
  if ('tenants' in c) return { have: sim.s.run.tenants.length, need: c.tenants };
  if ('minutes' in c) return { have: runMinutes(sim), need: c.minutes };
  if ('all' in c) {
    let worst = { have: 1, need: 1 };
    for (const x of c.all) {
      const p = progressOf(sim, x);
      if (p.have / p.need < worst.have / worst.need) worst = p;
    }
    return worst;
  }
  if ('any' in c) {
    let best = { have: 0, need: 1 };
    for (const x of c.any) {
      const p = progressOf(sim, x);
      if (p.have / p.need > best.have / best.need) best = p;
    }
    return best;
  }
  return { have: test(sim, c) ? 1 : 0, need: 1 };
}

// ---------------------------------------------------------------------------------------------
// Unlocks
// ---------------------------------------------------------------------------------------------

function unlock(sim: Sim, key: string, name: string, what: string): void {
  sim.s.run.unlocked[key] = now(sim);
  emit(sim, { t: 'unlock', key, name, what });
}

// Keys worked out once: this runs every second, and thousands of times during offline catch-up.
const FIXTURE_KEYS = FIXTURES.map((f) => [f, `fixture.${f.id}`] as const);
const ITEM_KEYS = ITEMS.map((i) => [i, `item.${i.id}`] as const);
const UPGRADE_KEYS = UPGRADES.map((u) => [u, `upgrade.${u.id}`] as const);

export function checkUnlocks(sim: Sim): void {
  const { run, meta } = sim.s;
  const has = run.unlocked;
  for (const u of UNLOCKS) if (has[u.key] === undefined && test(sim, u.when)) unlock(sim, u.key, u.name, u.what);
  for (const [f, key] of FIXTURE_KEYS) {
    if (has[key] !== undefined) continue;
    // Once you've met a fixture, later runs get it as soon as there's a floor for it.
    const known = run.n > 1 && meta.known.includes(f.id) && run.floors.length > f.zone;
    if (!known && f.unlock && !test(sim, f.unlock)) continue;
    unlock(sim, key, f.name, f.desc);
    if (!meta.known.includes(f.id)) meta.known.push(f.id);
  }
  for (const [i, key] of ITEM_KEYS) {
    if (has[key] === undefined && (!i.unlock || test(sim, i.unlock))) unlock(sim, key, i.name, i.blurb);
  }
  if (has['tab.upgrades'] === undefined) return;
  for (const [u, key] of UPGRADE_KEYS) {
    if (has[key] === undefined && (!u.needs || test(sim, u.needs))) unlock(sim, key, u.name, u.desc);
  }
}

export const upgradeOpen = (sim: Sim, u: UpgradeDef): boolean => sim.s.run.unlocked[`upgrade.${u.id}`] !== undefined;

// ---------------------------------------------------------------------------------------------
// Goals and achievements
// ---------------------------------------------------------------------------------------------

export function giveReward(sim: Sim, r: Reward, key: 'Goals' | 'Contracts'): void {
  if (r.gold) earn(sim, key, r.gold, true);
  if (r.fame) addFame(sim, r.fame, true);
  if (r.favours) sim.s.run.favours += r.favours;
}

/** The next few things on Mort's list. */
export const visibleGoals = (sim: Sim, n = 3): GoalDef[] =>
  GOALS.filter((g) => !sim.s.run.goals.includes(g.id) && (!g.needs || test(sim, g.needs))).slice(0, n);

export function checkGoals(sim: Sim): void {
  const done = sim.s.run.goals;
  for (const g of GOALS) {
    if (done.includes(g.id) || (g.needs && !test(sim, g.needs)) || !test(sim, g.done)) continue;
    done.push(g.id);
    giveReward(sim, g.reward, 'Goals');
    log(sim, 'news', `Done: ${g.title}.`, { gold: g.reward.gold, fame: g.reward.fame });
    emit(sim, { t: 'goal', id: g.id, title: g.title });
  }
}

export function checkAchievements(sim: Sim): void {
  const have = sim.s.meta.achievements;
  let fresh = false;
  for (const a of ACHIEVEMENTS) {
    if (have.includes(a.id) || !test(sim, a.done)) continue;
    have.push(a.id);
    fresh = true;
    log(sim, 'news', `Achievement: ${a.name}. ${a.desc}`);
    emit(sim, { t: 'achievement', id: a.id, name: a.name });
  }
  if (fresh) refreshMods(sim);
}

export function checkProgress(sim: Sim): void {
  checkGoals(sim);
  checkUnlocks(sim);
  checkAchievements(sim);
}

/** The next hint worth showing, if there is one. */
export const nextTip = (sim: Sim): TipDef | null =>
  TIPS.find((t) => !sim.s.meta.tips.includes(t.id) && test(sim, t.when) && !(t.until && test(sim, t.until))) ?? null;
