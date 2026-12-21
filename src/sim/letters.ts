import { B, EVENTS, ITEMS, eventDef, zoneAt } from '../data';
import type { EventChoice, Outcome } from '../data/types';
import { clamp, count, emit, log, now, secs } from './core';
import { addFame, earn, incomeRate, spend } from './economy';
import { gearValue, makeGear } from './gear';
import { NEAR } from './grid';
import { mod, refreshMods } from './mods';
import { test } from './progress';
import { chance, int, pick, range, weighted } from './rng';
import { digFree } from './rooms';
import { itemAvailable } from './shop';
import { joinQueue, specialParty } from './spawn';
import { makeApplicant } from './tenants';
import type { Result, Sim } from './types';

export const choiceCost = (sim: Sim, c: EventChoice): number => (c.costMinutes ?? 0) * incomeRate(sim);

function scheduleLetter(sim: Sim): void {
  const gap = range(sim.s, 'world', B.letterEvery[0], B.letterEvery[1]);
  sim.s.run.eventAt = now(sim) + secs(gap / mod(sim, 'eventRate', 1));
}

/** Puts a letter on the mat. With no id, picks one that suits the dungeon. */
export function postLetter(sim: Sim, id?: string): boolean {
  const run = sim.s.run;
  if (run.event) return false;
  const pool = EVENTS.filter((e) => !run.lastEvents.includes(e.id) && (!e.needs || test(sim, e.needs)));
  if (!id && pool.length === 0) return false;
  const e = id ? eventDef(id) : weighted(sim.s, 'world', pool, (x) => x.weight);
  run.event = { id: e.id, ends: now(sim) + secs(e.seconds) };
  run.lastEvents.push(e.id);
  if (run.lastEvents.length > 5) run.lastEvents.shift();
  count(sim, 'letters');
  emit(sim, { t: 'letter', id: e.id });
  return true;
}

export function lettersTick(sim: Sim): void {
  const run = sim.s.run;
  if (run.event) {
    if (now(sim) >= run.event.ends) answer(sim, eventDef(run.event.id).fallback);
    return;
  }
  if (now(sim) >= run.eventAt && !postLetter(sim)) scheduleLetter(sim);
}

export function answer(sim: Sim, choice: number): Result {
  const run = sim.s.run;
  if (!run.event) return { ok: false, why: 'The letter has gone.' };
  const c = eventDef(run.event.id).choices[choice];
  if (!c) return { ok: false, why: 'That isn’t one of the options.' };
  const cost = choiceCost(sim, c);
  if (run.gold < cost) return { ok: false, why: 'You can’t afford that.' };
  if (run.favours < (c.costFavours ?? 0)) return { ok: false, why: 'You don’t have a Favour to call in.' };
  if (cost > 0) spend(sim, 'Letters', cost);
  run.favours -= c.costFavours ?? 0;
  run.event = null;
  scheduleLetter(sim);
  log(sim, 'event', c.text, cost > 0 ? { gold: -cost } : {});
  apply(sim, c.outcomes);
  return { ok: true, note: c.text };
}

function apply(sim: Sim, outcomes: readonly Outcome[]): void {
  const run = sim.s.run;
  for (const o of outcomes) {
    switch (o.do) {
      case 'gold': {
        const n = Math.abs(o.minutes) * incomeRate(sim);
        if (o.minutes > 0) earn(sim, 'Letters', n, true);
        else spend(sim, 'Letters', Math.min(run.gold, n));
        break;
      }
      case 'fame':
        addFame(sim, Math.max(1, run.fame * o.pct), true);
        break;
      case 'favours':
        run.favours += o.n;
        break;
      case 'boost':
        run.boosts = run.boosts.filter((b) => b.label !== o.label);
        run.boosts.push({ label: o.label, effects: o.effects.map((e) => ({ ...e })), ends: now(sim) + secs(o.seconds) });
        refreshMods(sim);
        break;
      case 'party':
        for (let i = 0; i < (o.n ?? 1); i++) joinQueue(sim, specialParty(sim, o.kind), true);
        break;
      case 'flood':
        floodRooms(sim, o.rooms);
        break;
      case 'dig':
        freeRoom(sim);
        break;
      case 'mood':
        for (const t of run.tenants) {
          t.mood = clamp(t.mood + o.n, 0, 100);
          if (o.n > 0) t.glee += o.n * 0.7;
          else t.sore -= o.n * 0.7;
        }
        break;
      case 'sellRack': {
        let total = 0;
        for (const g of run.shop.rack) total += gearValue(sim, g) * B.scrapValue * o.mult;
        run.shop.rack = [];
        earn(sim, 'Scrap', total);
        break;
      }
      case 'gift':
        giveGear(sim, o.tier);
        break;
      case 'applicant':
        run.applicants.unshift(makeApplicant(sim, 5));
        break;
      case 'chance': {
        const won = chance(sim.s, 'world', o.p);
        log(sim, 'event', won ? o.winText : o.loseText);
        apply(sim, won ? o.win : o.lose);
        break;
      }
    }
  }
}

function floodRooms(sim: Sim, n: number): void {
  const floors = sim.s.run.floors;
  const floor = floors[int(sim.s, 'world', floors.length)]!;
  const cells = floor.rooms.map((r, i) => ({ r, i })).filter((x) => x.r.fix !== '' && x.r.flood === 0);
  for (let i = 0; i < n && cells.length > 0; i++) {
    const [x] = cells.splice(int(sim.s, 'world', cells.length), 1);
    x!.r.flood = now(sim) + secs(200);
  }
}

/** Subsidence, in the good way. */
function freeRoom(sim: Sim): void {
  const floors = sim.s.run.floors;
  for (let f = floors.length - 1; f >= 0; f--) {
    const rooms = floors[f]!.rooms;
    const spots = rooms.map((_, i) => i).filter((i) => !rooms[i]!.dug && NEAR[i]!.some((n) => rooms[n]!.dug));
    if (spots.length === 0) continue;
    digFree(sim, f, pick(sim.s, 'world', spots));
    log(sim, 'event', `A new room has opened up on ${zoneAt(f).code}.`);
    return;
  }
  // Nowhere left to fall into.
  earn(sim, 'Letters', incomeRate(sim), true);
}

function giveGear(sim: Sim, above: number): void {
  const owned = ITEMS.filter((i) => i.kind !== 'consumable' && itemAvailable(sim, i)).reduce((n, i) => Math.max(n, i.tier), 1);
  const want = Math.min(6, owned + above);
  const pool = ITEMS.filter((i) => i.kind !== 'consumable' && i.tier === want);
  if (pool.length === 0) return;
  const g = makeGear(sim, pick(sim.s, 'world', pool).id);
  g.tales.push('Fell off a cart.');
  sim.s.run.shop.rack.push(g);
}
