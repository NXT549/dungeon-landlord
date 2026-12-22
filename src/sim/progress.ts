import { ACHIEVEMENTS, B, BUSINESSES, GOALS, REGIONS, RIVALS, UPGRADES } from '../data';
import type { Condition, GoalDef, UpgradeDef } from '../data/types';
import { available, might } from './business';
import { emit, now } from './core';
import { refreshMods } from './mods';
import type { Sim } from './types';

/** Rivals whose every region is yours. */
export const provinces = (sim: Sim): number =>
  RIVALS.filter((v) => v.id !== 'you' && REGIONS.every((r) => r.owner !== v.id || sim.s.run.regions.includes(r.id))).length;

/** Whether a condition holds right now. */
export function test(sim: Sim, c: Condition): boolean {
  const run = sim.s.run;
  if ('run' in c) return (run.stats[c.run] ?? 0) >= c.gte;
  if ('earned' in c) return run.earned >= c.earned;
  if ('owned' in c) return (run.owned[c.owned] ?? 0) >= c.gte;
  if ('manager' in c) return run.managers.includes(c.manager);
  if ('upgrade' in c) return run.upgrades.includes(c.upgrade);
  if ('steward' in c) return run.stewards[c.steward] !== undefined;
  if ('might' in c) return might(sim) >= c.might;
  if ('renown' in c) return run.renown >= c.renown;
  if ('clerk' in c) return run.clerk;
  if ('marshal' in c) return run.marshal;
  if ('life' in c) return (sim.s.meta.stats[c.life] ?? 0) >= c.gte;
  if ('reigns' in c) return run.n - 1 >= c.reigns;
  if ('crowns' in c) return sim.s.meta.crowns >= c.crowns;
  if ('crowned' in c) return sim.s.meta.crowned !== null;
  if ('regions' in c) return run.regions.length >= c.regions;
  if ('provinces' in c) return provinces(sim) >= c.provinces;
  return c.all.every((x) => test(sim, x));
}

/** How far along a condition is, for progress bars. Combined conditions add their parts up. */
export function progressOf(sim: Sim, c: Condition): { have: number; need: number } {
  const run = sim.s.run;
  if ('run' in c) return { have: Math.min(c.gte, run.stats[c.run] ?? 0), need: c.gte };
  if ('earned' in c) return { have: Math.min(c.earned, run.earned), need: c.earned };
  if ('owned' in c) return { have: Math.min(c.gte, run.owned[c.owned] ?? 0), need: c.gte };
  if ('might' in c) return { have: Math.min(c.might, might(sim)), need: c.might };
  if ('renown' in c) return { have: Math.min(c.renown, run.renown), need: c.renown };
  if ('regions' in c) return { have: Math.min(c.regions, run.regions.length), need: c.regions };
  if ('all' in c) {
    return c.all.reduce(
      (sum, x) => {
        const p = progressOf(sim, x);
        return { have: sum.have + p.have, need: sum.need + p.need };
      },
      { have: 0, need: 0 },
    );
  }
  return { have: test(sim, c) ? 1 : 0, need: 1 };
}

export function checkUnlocks(sim: Sim): void {
  const run = sim.s.run;
  for (const b of BUSINESSES) {
    const key = `biz.${b.id}`;
    if (run.unlocked[key] !== undefined || !available(sim, b) || (b.opens && !test(sim, b.opens))) continue;
    run.unlocked[key] = now(sim);
    if (b.opens) emit(sim, { t: 'unlock', key, name: b.name, what: b.blurb });
  }
  if (run.unlocked.rivals === undefined && run.earned >= B.rivalsOpen) {
    run.unlocked.rivals = now(sim);
    emit(sim, { t: 'unlock', key: 'rivals', name: 'Rivals', what: 'Five businesses have noticed you. Buy them out.' });
  }
  if (run.unlocked.war === undefined && run.unlocked.rivals !== undefined && run.earned >= B.warOpens) {
    run.unlocked.war = now(sim);
    emit(sim, { t: 'unlock', key: 'war', name: 'War', what: 'Your guild can take regions by force.' });
  }
  for (const u of UPGRADES) {
    const key = `upgrade.${u.id}`;
    if (run.unlocked[key] !== undefined || (u.needs && !test(sim, u.needs))) continue;
    run.unlocked[key] = now(sim);
    emit(sim, { t: 'unlock', key, name: u.name, what: u.desc });
  }
}

/** Upgrades on sale: seen, not yet bought, cheapest first. */
export const openUpgrades = (sim: Sim): UpgradeDef[] =>
  UPGRADES.filter((u) => sim.s.run.unlocked[`upgrade.${u.id}`] !== undefined && !sim.s.run.upgrades.includes(u.id)).sort((a, b) => a.cost - b.cost);

/** The thing on Mort's list right now. */
export const currentGoal = (sim: Sim): GoalDef | null => GOALS.find((g) => !sim.s.run.goals.includes(g.id)) ?? null;

export function checkGoals(sim: Sim): void {
  const run = sim.s.run;
  for (const g of GOALS) {
    if (run.goals.includes(g.id) || !test(sim, g.done)) continue;
    run.goals.push(g.id);
    // A reward isn't income: it doesn't count towards anything.
    run.gold += g.reward;
    emit(sim, { t: 'goal', id: g.id, title: g.title, reward: g.reward });
  }
}

function checkAchievements(sim: Sim): void {
  const meta = sim.s.meta;
  if (meta.crowned === null && REGIONS.every((r) => r.owner === 'you' || sim.s.run.regions.includes(r.id))) {
    meta.crowned = sim.s.tick;
    emit(sim, { t: 'crowned' });
  }
  let earnedOne = false;
  for (const a of ACHIEVEMENTS) {
    if (meta.achievements.includes(a.id) || !test(sim, a.done)) continue;
    meta.achievements.push(a.id);
    earnedOne = true;
    emit(sim, { t: 'achievement', id: a.id });
  }
  if (earnedOne) refreshMods(sim);
}

export function checkProgress(sim: Sim): void {
  checkAchievements(sim);
  checkGoals(sim);
  checkUnlocks(sim);
}
