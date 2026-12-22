/** Everything the player can do. The UI never changes state any other way. */
import { B, bizDef, layerDef, upgradeDef } from '../data';
import type { BountyId, LayerId, QuestKind, Tactic } from '../data/types';
import { affordable, buyCount, buyLevels, cycleTicks, isOpen, managed, owned, type BuyMode } from './business';
import { count, emit } from './core';
import { spend } from './economy';
import { mod, refreshMods } from './mods';
import { checkProgress } from './progress';
import { buyTrap, hireClerk, postQuest, recallQuest } from './quests';
import { buyOut, startPriceWar } from './rivals';
import { step } from './step';
import { abdicate, buyPerk } from './prestige';
import { stewardReady } from './steward';
import { attack, defend, hireMarshal } from './war';
import type { Result, Sim } from './types';

export type Action =
  | { do: 'tap'; biz: string }
  | { do: 'buy'; biz: string; mode: BuyMode }
  | { do: 'hire'; biz: string }
  | { do: 'upgrade'; id: string }
  /** Hires a district's steward, or once hired, starts and stops them. */
  | { do: 'steward'; layer: LayerId }
  | { do: 'quest'; floor: string; kind: QuestKind; bounty: BountyId }
  | { do: 'recall'; floor: string }
  | { do: 'trap'; floor: string }
  | { do: 'clerk' }
  | { do: 'pricewar'; region: string }
  | { do: 'buyout'; region: string }
  | { do: 'attack'; region: string; might: number; tactic: Tactic }
  /** Orders against the raid on its way. */
  | { do: 'defend'; tactic: Tactic }
  | { do: 'marshal' }
  | { do: 'abdicate' }
  | { do: 'perk'; id: string };

const no = (why: string): Result => ({ ok: false, why });
const YES: Result = { ok: true };

/** Starts an idle bar, or pushes a filling one along. */
function tap(sim: Sim, id: string): Result {
  const b = bizDef(id);
  if (owned(sim, id) === 0) return no(`Buy ${b.name} first.`);
  const run = sim.s.run;
  if (b.floor && !run.quests[id]) return no('Post a quest on this floor first.');
  count(sim, 'taps');
  const t = run.timers[id];
  if (t === undefined && !managed(sim, id)) {
    run.timers[id] = 0;
  } else {
    const length = cycleTicks(sim, b);
    const push = Math.max(B.hurrySeconds * B.TPS, length * B.hurryShare) * mod(sim, 'tap', 1);
    const next = (t ?? 0) + push;
    run.timers[id] = next;
    // Pay straight away if that filled it, rather than on the next tick.
    if (next >= length) step(sim, 1);
  }
  checkProgress(sim);
  return YES;
}

function buy(sim: Sim, id: string, mode: BuyMode): Result {
  if (!isOpen(sim, id)) return no('Not yet.');
  if (mode === 'max' && affordable(sim, id) === 0) return no('Not enough gold.');
  if (!buyLevels(sim, id, buyCount(sim, id, mode))) return no('Not enough gold.');
  checkProgress(sim);
  return YES;
}

function hire(sim: Sim, id: string): Result {
  const b = bizDef(id);
  if (!b.manager) return no('The quest clerk handles the dungeon.');
  if (managed(sim, id)) return no(`${b.manager.name} already works here.`);
  if (owned(sim, id) === 0) return no(`Buy ${b.name} first.`);
  if (!spend(sim, b.manager.cost)) return no('Not enough gold.');
  sim.s.run.managers.push(id);
  emit(sim, { t: 'hired', biz: id });
  checkProgress(sim);
  return YES;
}

function steward(sim: Sim, layer: LayerId): Result {
  const run = sim.s.run;
  const who = layerDef(layer).steward;
  if (!who) return no('No steward will work down there.');
  if (run.stewards[layer] !== undefined) {
    run.stewards[layer] = !run.stewards[layer];
    return YES;
  }
  if (!stewardReady(sim, layer)) return no(`${who.name} won’t start until every business here has a manager.`);
  if (!spend(sim, who.cost)) return no('Not enough gold.');
  run.stewards[layer] = true;
  emit(sim, { t: 'steward', layer });
  checkProgress(sim);
  return YES;
}

function upgrade(sim: Sim, id: string): Result {
  const u = upgradeDef(id);
  if (sim.s.run.upgrades.includes(id)) return no('You already have that.');
  if (sim.s.run.unlocked[`upgrade.${id}`] === undefined) return no('Not yet.');
  if (!spend(sim, u.cost)) return no('Not enough gold.');
  sim.s.run.upgrades.push(id);
  refreshMods(sim);
  emit(sim, { t: 'upgrade', id });
  checkProgress(sim);
  return YES;
}

/** Goals and unlocks can follow from anything that worked. */
function done(sim: Sim, result: Result): Result {
  if (result.ok) checkProgress(sim);
  return result;
}

export function dispatch(sim: Sim, a: Action): Result {
  switch (a.do) {
    case 'tap':
      return tap(sim, a.biz);
    case 'buy':
      return buy(sim, a.biz, a.mode);
    case 'hire':
      return hire(sim, a.biz);
    case 'upgrade':
      return upgrade(sim, a.id);
    case 'steward':
      return steward(sim, a.layer);
    case 'quest':
      return done(sim, postQuest(sim, a.floor, a.kind, a.bounty));
    case 'recall':
      return done(sim, recallQuest(sim, a.floor));
    case 'trap':
      return done(sim, buyTrap(sim, a.floor));
    case 'clerk':
      return done(sim, hireClerk(sim));
    case 'pricewar':
      return done(sim, startPriceWar(sim, a.region));
    case 'buyout':
      return done(sim, buyOut(sim, a.region));
    case 'attack':
      return done(sim, attack(sim, a.region, a.might, a.tactic));
    case 'defend':
      return done(sim, defend(sim, a.tactic));
    case 'marshal':
      return done(sim, hireMarshal(sim));
    case 'abdicate':
      return abdicate(sim);
    case 'perk':
      return buyPerk(sim, a.id);
  }
}
