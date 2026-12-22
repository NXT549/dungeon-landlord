/**
 * The quest board. A dungeon floor's bar only fills while a quest is posted on it. Public quests
 * bring a crowd (Renown, custom for the inn, gear for the smithy); guild contracts send your own
 * people, which pays more and ties up their Might until they're back.
 */
import { B, BUSINESSES, CLERK, bizDef } from '../data';
import type { BountyId, BusinessDef, QuestKind } from '../data/types';
import { freeMight, owned } from './business';
import { count, emit } from './core';
import { spend } from './economy';
import { mod } from './mods';
import type { Result, Sim } from './types';

const no = (why: string): Result => ({ ok: false, why });
const YES: Result = { ok: true };

export const questsActive = (sim: Sim): number => Object.keys(sim.s.run.quests).length;

/** How many quests can be posted at once. */
export const questSlots = (sim: Sim): number => 1 + B.questSlots.filter((at) => sim.s.run.renown >= at).length + mod(sim, 'slots', 0);

/** The Renown that opens the next slot, if there is one. */
export const nextSlotAt = (sim: Sim): number | null => B.questSlots.find((at) => sim.s.run.renown < at) ?? null;

export function postQuest(sim: Sim, id: string, kind: QuestKind, bounty: BountyId): Result {
  const b = bizDef(id);
  const run = sim.s.run;
  if (!b.floor) return no('Quests go to the dungeon.');
  if (owned(sim, id) === 0) return no(`Open ${b.name} first.`);
  if (run.quests[id]) return no('There’s already a quest down there.');
  if (questsActive(sim) >= questSlots(sim)) return no('The noticeboard is full. More Renown means more quests.');
  if (kind === 'contract' && freeMight(sim) < b.floor.might) return no(`A contract there needs ${b.floor.might} free Might.`);
  run.quests[id] = { kind, bounty };
  run.timers[id] = 0;
  count(sim, 'quests');
  if (kind === 'contract') count(sim, 'contracts');
  return YES;
}

/** Calls a quest off. Whatever it had done so far is lost. */
export function recallQuest(sim: Sim, id: string): Result {
  if (!sim.s.run.quests[id]) return no('Nothing is posted there.');
  delete sim.s.run.quests[id];
  delete sim.s.run.timers[id];
  return YES;
}

export function hireClerk(sim: Sim): Result {
  if (sim.s.run.clerk) return no(`${CLERK.name} already works here.`);
  if (!BUSINESSES.some((b) => b.floor && owned(sim, b.id) > 0)) return no('Open a floor first.');
  if (!spend(sim, CLERK.cost)) return no('Not enough gold.');
  sim.s.run.clerk = true;
  emit(sim, { t: 'clerk' });
  return YES;
}

export function trapCost(sim: Sim, b: BusinessDef): number {
  return mod(sim, 'cost', 1) * b.floor!.trapCost * b.floor!.trapGrowth ** (sim.s.run.traps[b.id] ?? 0);
}

export function buyTrap(sim: Sim, id: string): Result {
  const b = bizDef(id);
  if (!b.floor) return no('Traps go in the dungeon.');
  if (owned(sim, id) === 0) return no(`Open ${b.name} first.`);
  if (!spend(sim, trapCost(sim, b))) return no('Not enough gold.');
  sim.s.run.traps[id] = (sim.s.run.traps[id] ?? 0) + 1;
  emit(sim, { t: 'trap', floor: id });
  return YES;
}
