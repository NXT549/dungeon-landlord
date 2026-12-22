/**
 * Territory wars. You march Might at a neighbouring region with a tactic, and the fight takes a while.
 * Winning takes the region for a fraction of its price. Every war makes you more notorious, and the
 * notorious get raided. Nothing raids while you're away, home can't be taken, and Might that's hurt
 * always heals: nothing here can leave a game stuck.
 */
import { B, MARSHAL, TACTICS, regionDef, rivalDef } from '../data';
import type { RivalId, Tactic } from '../data/types';
import { freeMight, might } from './business';
import { count, emit } from './core';
import { spend } from './economy';
import { mod, refreshMods } from './mods';
import { holds, priceOf, reachable, regionsOf, steepening, taken } from './rivals';
import { rnd } from './rng';
import type { Result, Sim } from './types';

const no = (why: string): Result => ({ ok: false, why });
const YES: Result = { ok: true };

export const warOpen = (sim: Sim): boolean => sim.s.run.unlocked.war !== undefined;

const beats = (a: Tactic): Tactic => TACTICS.find((t) => t.id === a)!.beats;
/** The tactic that beats this one. */
export const counterTo = (a: Tactic): Tactic => TACTICS.find((t) => t.beats === a)!.id;

/** How much a tactic is worth against another: more if it beats it, less if it's beaten. No orders counts as even. */
export const edge = (mine: Tactic | null, theirs: Tactic): number => (mine === null ? 1 : beats(mine) === theirs ? B.tacticEdge : beats(theirs) === mine ? 1 / B.tacticEdge : 1);

/** Chance that strength `a` beats strength `d`. */
const chance = (a: number, d: number): number => (a <= 0 ? 0 : a ** B.battlePower / (a ** B.battlePower + d ** B.battlePower));

const hash = (text: string): number => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** What the scouts expect a region to do. It changes after every fight there. */
export const likelyStance = (sim: Sim, id: string): Tactic => TACTICS[(hash(id) + sim.s.seed + (sim.s.run.stats[`fought.${id}`] ?? 0)) % TACTICS.length]!.id;

/** How often the scouts are right. */
export const scoutRight = (sim: Sim): number => Math.min(1, mod(sim, 'scout', B.scoutRight));

/** Each stance the other side might really take, with how likely it is. */
function stances(sim: Sim, id: string): [Tactic, number][] {
  const likely = likelyStance(sim, id);
  const right = scoutRight(sim);
  return TACTICS.map((t) => [t.id, t.id === likely ? right : (1 - right) / (TACTICS.length - 1)]);
}

/** Might defending a region. Every region you hold makes the rest put up more of a fight. */
export const strengthOf = (sim: Sim, id: string): number => Math.round(B.warBase * steepening(sim, B.warGrowth, B.warLateGrowth) * (rivalDef(regionDef(id).owner).strength ?? 1));

/** The chance of winning an attack, over everything they might do. */
export const odds = (sim: Sim, id: string, men: number, tactic: Tactic): number =>
  stances(sim, id).reduce((p, [theirs, share]) => p + share * chance(men * edge(tactic, theirs), strengthOf(sim, id)), 0);

/** Wages and supplies for marching on a region. */
export const marchCost = (sim: Sim, id: string): number => priceOf(sim, id) * B.marchShare;

export const battleSeconds = (sim: Sim): number => Math.min(B.battleMax, B.battleMin + B.battlePerRegion * taken(sim));

export function attack(sim: Sim, id: string, men: number, tactic: Tactic): Result {
  const run = sim.s.run;
  const r = regionDef(id);
  if (!warOpen(sim)) return no('You’re not ready for a war yet.');
  if (holds(sim, id)) return no(`${r.name} is already yours.`);
  if (!reachable(sim, id)) return no(`${r.name} doesn’t border anything of yours.`);
  if (run.war) return no('Your people are already out on one campaign.');
  if (run.priceWar?.region === id) return no('Let the price war finish first.');
  men = Math.floor(men);
  if (men < 1) return no('Send somebody.');
  if (men > freeMight(sim)) return no('You don’t have that much Might free.');
  if (!spend(sim, marchCost(sim, id))) return no('Not enough gold to supply them.');
  run.war = { region: id, might: men, tactic, left: Math.round(battleSeconds(sim) * B.TPS) };
  count(sim, 'attacks');
  emit(sim, { t: 'march', region: id });
  return YES;
}

/** Orders for the raid that's on its way. */
export function defend(sim: Sim, tactic: Tactic): Result {
  if (!sim.s.run.raid) return no('Nobody is coming.');
  sim.s.run.raid.stance = tactic;
  return YES;
}

export function hireMarshal(sim: Sim): Result {
  const run = sim.s.run;
  if (run.marshal) return no(`${MARSHAL.name} already works here.`);
  if (!warOpen(sim)) return no('There’s no war to run.');
  if (!spend(sim, MARSHAL.cost)) return no('Not enough gold.');
  run.marshal = true;
  if (run.raid) run.raid.stance = counterTo(likelyStance(sim, run.raid.region));
  emit(sim, { t: 'marshal' });
  return YES;
}

// ---------------------------------------------------------------------------------------------
// Time passing
// ---------------------------------------------------------------------------------------------

/** What the other side turns out to do. */
function reveal(sim: Sim, id: string): Tactic {
  let roll = rnd(sim.s, 'war');
  for (const [t, share] of stances(sim, id)) {
    roll -= share;
    if (roll < 0) return t;
  }
  return likelyStance(sim, id);
}

const raidGap = (sim: Sim): number => Math.round(Math.max(B.raidMin, B.raidEvery / (1 + sim.s.run.notoriety * B.raidPerNotoriety)) * (0.75 + rnd(sim.s, 'war') * 0.5) * B.TPS);

/** Your regions that a rival with anything left can walk into. */
export const raidTargets = (sim: Sim): { region: string; rival: RivalId }[] =>
  sim.s.run.regions.flatMap((id) => {
    const from = regionDef(id).next.find((n) => !holds(sim, n));
    return from ? [{ region: id, rival: regionDef(from).owner }] : [];
  });

function finishAttack(sim: Sim): void {
  const run = sim.s.run;
  const war = run.war!;
  const { region, might: men, tactic } = war;
  const strength = strengthOf(sim, region);
  const theirs = reveal(sim, region);
  const won = rnd(sim.s, 'war') < chance(men * edge(tactic, theirs), strength);
  run.war = null;
  count(sim, `fought.${region}`);
  run.wounded += men * (won ? B.winHurt : B.lossHurt);
  run.notoriety += won ? 1 : 0.5;
  if (run.raidIn <= 0) run.raidIn = raidGap(sim);
  // Bought while the army was still walking there: nothing left to fight for.
  if (holds(sim, region)) return;
  emit(sim, { t: 'battle', region, won, theirs });
  if (!won) return;
  count(sim, 'victories');
  run.regions.push(region);
  run.willing = run.willing.filter((x) => x !== region);
  refreshMods(sim);
  const rival = regionDef(region).owner;
  if (regionsOf(rival).every((r) => holds(sim, r.id))) emit(sim, { t: 'province', rival });
}

function finishRaid(sim: Sim): void {
  const run = sim.s.run;
  const raid = run.raid!;
  const men = freeMight(sim);
  const theirs = reveal(sim, raid.region);
  const won = rnd(sim.s, 'war') < chance(men * edge(raid.stance, theirs) * B.homeEdge, raid.strength);
  run.raid = null;
  count(sim, `fought.${raid.region}`);
  run.wounded += won ? Math.min(men, raid.strength) * B.winHurt : men * B.lossHurt;
  emit(sim, { t: 'defence', region: raid.region, won, theirs });
  if (won) {
    count(sim, 'repelled');
    return;
  }
  count(sim, 'raided');
  run.regions = run.regions.filter((x) => x !== raid.region);
  refreshMods(sim);
}

function startRaid(sim: Sim): void {
  const run = sim.s.run;
  const targets = raidTargets(sim);
  if (targets.length === 0) return;
  const { region, rival } = targets[Math.floor(rnd(sim.s, 'war') * targets.length)]!;
  const strength = Math.round(B.warBase * steepening(sim, B.warGrowth, B.warLateGrowth) * (rivalDef(rival).strength ?? 1) * B.raidShare);
  run.raid = { region, rival, strength, left: B.raidWarning * B.TPS, stance: run.marshal ? counterTo(likelyStance(sim, region)) : null };
  emit(sim, { t: 'raid', region, rival });
}

/**
 * The least Might that will be there when the raid lands: who's free now, plus whoever gets home from
 * a campaign first, counted as if it went badly.
 */
export function defendersInTime(sim: Sim): number {
  const { war, raid } = sim.s.run;
  const returning = war && raid && war.left <= raid.left ? Math.floor(war.might * (1 - B.lossHurt)) : 0;
  return freeMight(sim) + returning;
}

/** The chance of holding off the raid with the orders as they stand. */
export function holdOdds(sim: Sim): number {
  const raid = sim.s.run.raid;
  if (!raid) return 1;
  return stances(sim, raid.region).reduce((p, [theirs, share]) => p + share * chance(defendersInTime(sim) * edge(raid.stance, theirs) * B.homeEdge, raid.strength), 0);
}

export function runWar(sim: Sim, ticks: number): void {
  const run = sim.s.run;
  if (run.wounded > 0) run.wounded = Math.max(0, run.wounded - (might(sim) * mod(sim, 'healing', B.healPerSecond) * ticks) / B.TPS);
  if (run.notoriety > 0) run.notoriety = Math.max(0, run.notoriety - ticks / B.TPS / B.notorietyFade);
  if (run.war) {
    run.war.left -= ticks;
    if (run.war.left <= 0) finishAttack(sim);
  }
  // Rivals don't raid an empty chair. Anything on its way while you were out gave up and went home.
  if (sim.offline) {
    run.raid = null;
    return;
  }
  if (run.raid) {
    run.raid.left -= ticks;
    if (run.raid.left <= 0) finishRaid(sim);
  } else if (run.notoriety > 0) {
    run.raidIn -= ticks;
    if (run.raidIn <= 0) {
      startRaid(sim);
      run.raidIn = raidGap(sim);
    }
  }
}
