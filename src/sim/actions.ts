import { B, UPGRADES, ZONES, upgradeDef, zoneAt } from '../data';
import type { AutoId, ItemKind, PartyKind } from '../data/types';
import { acceptContract, claimContract, declineContract } from './contracts';
import { best, clamp, count, emit, log, now } from './core';
import { addFame, earn, incomeRate, spend } from './economy';
import { appeal, holiday } from './legend';
import { answer, postLetter } from './letters';
import { mod, refreshMods } from './mods';
import { buyPerk, endRun, signCharter } from './prestige';
import { checkProgress, upgradeOpen } from './progress';
import { build, collect, dig, hasPile, makeFloor, moveRoom, rearm, refill, sellRoom, upgradeRoom } from './rooms';
import { restock, restoreGear, scrapGear, stockCap } from './shop';
import { admit, joinQueue, specialParty, summonLegend } from './spawn';
import { collectAll, rearmSome, refillSome, restockSome } from './staff';
import { announceEviction, evictionCost, hire, makeApplicant, moodTarget, removeTenant } from './tenants';
import type { Result, Sim } from './types';

/** Everything a player can do. The interface sends these and never touches the state itself. */
export type Action =
  | { do: 'gates' }
  | { do: 'autoGates'; on: boolean }
  | { do: 'fee'; value: number }
  | { do: 'dig'; floor: number; cell: number }
  | { do: 'build'; floor: number; cell: number; fix: string }
  | { do: 'upgrade'; floor: number; cell: number }
  | { do: 'sell'; floor: number; cell: number }
  | { do: 'move'; floor: number; from: number; to: number }
  | { do: 'toggle'; floor: number; cell: number }
  | { do: 'rearm'; floor: number; cell: number }
  | { do: 'refill'; floor: number; cell: number }
  | { do: 'collect'; floor: number; cell: number }
  | { do: 'rearmAll' }
  | { do: 'refillAll' }
  | { do: 'collectAll' }
  | { do: 'openFloor' }
  | { do: 'hire'; applicant: number; floor: number; cell: number }
  | { do: 'turnAway'; applicant: number }
  | { do: 'evict'; tenant: number }
  | { do: 'rent'; tenant: number; rent: number }
  | { do: 'reroll'; favour: boolean }
  | { do: 'restock'; item: string; n: number }
  | { do: 'restockAll' }
  | { do: 'target'; item: string; n: number }
  | { do: 'markup'; kind: ItemKind | 'used'; value: number }
  | { do: 'scrap'; gear: number }
  | { do: 'restore'; gear: number }
  | { do: 'permit'; id: string }
  | { do: 'staff'; job: AutoId; on: boolean }
  | { do: 'accept'; contract: number }
  | { do: 'claim'; contract: number }
  | { do: 'decline'; contract: number }
  | { do: 'answer'; choice: number }
  | { do: 'holiday' }
  | { do: 'appeal' }
  | { do: 'evicted' }
  | { do: 'sellUp' }
  | { do: 'perk'; id: string }
  | { do: 'charter'; id: string; name: string }
  | { do: 'tip'; id: string }
  | { do: 'cheat'; what: Cheat; n?: number; id?: string };

export type Cheat = 'gold' | 'fame' | 'favours' | 'deeds' | 'party' | 'letter' | 'legend' | 'evict' | 'applicant';

const ok: Result = { ok: true };
const no = (why: string): Result => ({ ok: false, why });

// ---------------------------------------------------------------------------------------------
// Upgrades and floors
// ---------------------------------------------------------------------------------------------

export const upgradeLevel = (sim: Sim, id: string): number => sim.s.run.upgrades[id] ?? 0;
export const upgradePrice = (sim: Sim, id: string): number => upgradeDef(id).cost * upgradeDef(id).growth ** upgradeLevel(sim, id);

export function whyNotPermit(sim: Sim, id: string): string {
  const u = upgradeDef(id);
  if (!upgradeOpen(sim, u)) return 'Not available yet.';
  if (upgradeLevel(sim, id) >= u.max) return 'That’s as far as it goes.';
  if (sim.s.run.gold < upgradePrice(sim, id)) return 'You can’t afford the paperwork.';
  return '';
}

function buyPermit(sim: Sim, id: string): Result {
  const why = whyNotPermit(sim, id);
  if (why) return no(why);
  const u = upgradeDef(id);
  spend(sim, 'Upgrades', upgradePrice(sim, id));
  sim.s.run.upgrades[id] = upgradeLevel(sim, id) + 1;
  count(sim, 'upgrades');
  sim.s.run.stats.staff = UPGRADES.filter((x) => x.auto && upgradeLevel(sim, x.id) > 0).length;
  refreshMods(sim);
  if (u.auto && upgradeLevel(sim, id) === 1) log(sim, 'news', `${u.name} hired. ${u.blurb}`);
  return ok;
}

export interface NextFloor {
  index: number;
  why: string;
  cost: number;
  fame: number;
}

/** The next floor down, and what's stopping you. */
export function nextFloor(sim: Sim): NextFloor | null {
  const index = sim.s.run.floors.length;
  if (index >= ZONES.length) return null;
  const z = zoneAt(index);
  let why = '';
  if (z.perk && (sim.s.meta.perks[z.perk] ?? 0) === 0) why = 'That needs a permit only Deeds can buy.';
  else if (sim.s.run.peakFame < z.openFame) why = `You need ${z.openFame} fame before anyone will ride the lift that far.`;
  else if (sim.s.run.gold < z.openCost) why = 'You can’t afford the digging.';
  return { index, why, cost: z.openCost, fame: z.openFame };
}

function openFloor(sim: Sim): Result {
  const next = nextFloor(sim);
  if (!next) return no('That’s bedrock. And the bedrock has a lawyer.');
  if (next.why) return no(next.why);
  spend(sim, 'New floors', next.cost);
  sim.s.run.floors.push(makeFloor(next.index));
  count(sim, 'floorsOpened');
  best(sim, 'best.floors', sim.s.run.floors.length);
  const z = zoneAt(next.index);
  log(sim, 'news', `${z.name} is open. ${z.tagline}`, { where: z.code });
  emit(sim, { t: 'floor', floor: next.index });
  return ok;
}

// ---------------------------------------------------------------------------------------------
// Tenants
// ---------------------------------------------------------------------------------------------

export const rerollCost = (sim: Sim): number => Math.max(5, incomeRate(sim) * B.rerollMinutes);

function reroll(sim: Sim, favour: boolean): Result {
  const run = sim.s.run;
  if (favour) {
    if (run.favours < 1) return no('You don’t have a Favour to call in.');
    run.favours--;
  } else if (!spend(sim, 'Tenants', rerollCost(sim))) return no('You can’t afford the advert.');
  const n = Math.max(1, Math.round(mod(sim, 'listingSlots', B.listingSlots)));
  // A Favour gets you the better sort of monster.
  run.applicants = Array.from({ length: n }, () => makeApplicant(sim, favour ? 3 : 0));
  count(sim, 'rerolls');
  return ok;
}

function evict(sim: Sim, id: number): Result {
  const t = sim.tenants.get(id);
  if (!t) return no('They’ve already gone.');
  if (t.fight > 0) return no(`${t.name} is busy with a customer.`);
  if (!spend(sim, 'Tenants', evictionCost(t))) return no('You can’t afford the compensation.');
  announceEviction(sim, t);
  removeTenant(sim, t);
  return ok;
}

function setRent(sim: Sim, id: number, rent: number): Result {
  const t = sim.tenants.get(id);
  if (!t) return no('They’ve already gone.');
  t.rent = clamp(Math.round(rent * 100) / 100, 0.05, 0.9);
  t.target = moodTarget(sim, t);
  return ok;
}

// ---------------------------------------------------------------------------------------------
// The front door
// ---------------------------------------------------------------------------------------------

export function dispatch(sim: Sim, a: Action): Result {
  const { run, meta } = sim.s;
  const paperwork = a.do === 'perk' || a.do === 'charter' || a.do === 'tip' || a.do === 'cheat';
  if (meta.between && !paperwork) return no('You don’t have a dungeon right now.');
  if (run.legend.atDoor && !paperwork && a.do !== 'appeal' && a.do !== 'evicted') return no('There’s a Legend in the office. Deal with him first.');
  const result = act(sim, a);
  if (result.ok && !meta.between) checkProgress(sim);
  return result;
}

function act(sim: Sim, a: Action): Result {
  const run = sim.s.run;
  switch (a.do) {
    case 'gates':
      if (run.queue.length === 0) return no('There’s nobody waiting.');
      return admit(sim) > 0 ? ok : no('It’s full in there. Wait for someone to leave, one way or another.');
    case 'autoGates':
      run.autoGates = a.on;
      return ok;
    case 'fee':
      run.fee = clamp(a.value, B.feeSteps[0]!, B.feeSteps.at(-1)!);
      return ok;
    case 'dig':
      return dig(sim, a.floor, a.cell);
    case 'build':
      return build(sim, a.floor, a.cell, a.fix);
    case 'upgrade':
      return upgradeRoom(sim, a.floor, a.cell);
    case 'sell':
      return sellRoom(sim, a.floor, a.cell);
    case 'move':
      return moveRoom(sim, a.floor, a.from, a.to);
    case 'toggle': {
      const room = run.floors[a.floor]?.rooms[a.cell];
      if (!room?.fix) return no('There’s nothing there to switch.');
      room.on = !room.on;
      return ok;
    }
    case 'rearm':
      return rearm(sim, a.floor, a.cell);
    case 'refill':
      return refill(sim, a.floor, a.cell);
    case 'collect': {
      const room = run.floors[a.floor]?.rooms[a.cell];
      if (!room || !hasPile(room)) return no('Nothing to collect.');
      collect(sim, a.floor, a.cell);
      return ok;
    }
    case 'rearmAll':
      return rearmSome(sim, 99) > 0 ? ok : no('Nothing needs re-arming, or you can’t afford it.');
    case 'refillAll':
      return refillSome(sim, 99) > 0 ? ok : no('Nothing needs refilling, or you can’t afford it.');
    case 'collectAll':
      if (!run.floors.some((f) => f.rooms.some(hasPile))) return no('Nothing to collect.');
      collectAll(sim);
      return ok;
    case 'openFloor':
      return openFloor(sim);
    case 'hire':
      return hire(sim, a.applicant, a.floor, a.cell);
    case 'turnAway':
      run.applicants = run.applicants.filter((x) => x.id !== a.applicant);
      return ok;
    case 'evict':
      return evict(sim, a.tenant);
    case 'rent':
      return setRent(sim, a.tenant, a.rent);
    case 'reroll':
      return reroll(sim, a.favour);
    case 'restock':
      return restock(sim, a.item, a.n);
    case 'restockAll':
      return restockSome(sim, 99) > 0 ? ok : no('The shelves are as full as you asked for.');
    case 'target':
      run.shop.target[a.item] = clamp(Math.round(a.n), 0, stockCap(sim));
      return ok;
    case 'markup':
      run.shop.markup[a.kind] = clamp(a.value, B.markupSteps[0]!, B.markupSteps.at(-1)!);
      return ok;
    case 'scrap':
      return scrapGear(sim, a.gear);
    case 'restore':
      return restoreGear(sim, a.gear);
    case 'permit':
      return buyPermit(sim, a.id);
    case 'staff':
      run.staffOff = run.staffOff.filter((j) => j !== a.job);
      if (!a.on) run.staffOff.push(a.job);
      return ok;
    case 'accept':
      return acceptContract(sim, a.contract);
    case 'claim':
      return claimContract(sim, a.contract);
    case 'decline':
      return declineContract(sim, a.contract);
    case 'answer':
      return answer(sim, a.choice);
    case 'holiday':
      return holiday(sim);
    case 'appeal':
      return appeal(sim);
    case 'evicted':
      return endRun(sim, true);
    case 'sellUp':
      return endRun(sim, false);
    case 'perk':
      return buyPerk(sim, a.id);
    case 'charter':
      return signCharter(sim, a.id, a.name);
    case 'tip':
      if (!sim.s.meta.tips.includes(a.id)) sim.s.meta.tips.push(a.id);
      return ok;
    case 'cheat':
      return cheat(sim, a.what, a.n, a.id);
  }
}

/** For the debug panel and tests. Nothing in the normal interface sends these. */
function cheat(sim: Sim, what: Cheat, n?: number, id?: string): Result {
  const run = sim.s.run;
  switch (what) {
    case 'gold':
      earn(sim, 'Refunds', n ?? 1000, true);
      return ok;
    case 'fame':
      addFame(sim, n ?? 50, true);
      return ok;
    case 'favours':
      run.favours += n ?? 5;
      return ok;
    case 'deeds':
      sim.s.meta.deeds += n ?? 20;
      return ok;
    case 'party':
      joinQueue(sim, specialParty(sim, (id ?? 'normal') as PartyKind), true);
      return ok;
    case 'letter':
      run.event = null;
      return postLetter(sim, id) ? ok : no('No letter suits the dungeon right now.');
    case 'legend':
      if (n) run.legend.level = n;
      return summonLegend(sim) ? ok : no('He’s already here.');
    case 'evict':
      run.legend.level = Math.max(run.legend.level, B.legendTitle);
      run.legend.here = false;
      run.legend.next = now(sim);
      run.legend.atDoor = true;
      return ok;
    case 'applicant':
      run.applicants.push(makeApplicant(sim, n ?? 0));
      return ok;
  }
}
