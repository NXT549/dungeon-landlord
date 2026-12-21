import { B, zoneAt } from '../data';
import { KEVIN_TITLES } from '../data/flavour';
import { best, count, emit, fill, log, now, secs } from './core';
import { fameWorth } from './deaths';
import { addFame, earn, incomeRate, spend } from './economy';
import { distances, entranceOf, exitOf } from './grid';
import { mod } from './mods';
import type { Legend, Line, Party, Result, Sim } from './types';

/** "Kevin from the farm" today, "Kevin, the Legend" in two hours. */
export function legendTitle(l: Legend): string {
  let title = KEVIN_TITLES[0]!.title;
  for (const t of KEVIN_TITLES) if (l.level >= t.at) title = t.title;
  return fill(title, { k: l.name });
}

export const isLegend = (l: Legend): boolean => l.level >= B.legendTitle;

/** Depth reached: floors cleared, plus how far through the next one. */
function depthOf(sim: Sim, p: Party, cleared: boolean): number {
  if (cleared) return p.floor + 1;
  const floor = sim.s.run.floors[p.floor]!;
  const dist = distances(floor, exitOf(floor.zone));
  const total = Math.max(1, dist[entranceOf(floor.zone)]!);
  return p.floor + Math.max(0, Math.min(0.95, 1 - dist[p.cell]! / total));
}

export const visitGain = (sim: Sim, lines?: Line[]): number => {
  lines?.push({ label: 'Practice', op: '=', value: B.legendGain });
  return mod(sim, 'legendGrowth', B.legendGain, lines);
};

/** He's gone home, one way or another. */
export function legendFinish(sim: Sim, p: Party, how: 'dead' | 'fled' | 'out'): void {
  const run = sim.s.run;
  const l = run.legend;
  const k = p.heroes.find((h) => h.cls === 'legend');
  if (!k) return;
  const ready = isLegend(l);
  const cleared = k.alive && how === 'out' && p.floor === run.floors.length - 1;
  const depth = depthOf(sim, p, k.alive && how === 'out');
  const deeper = Math.floor(depth) > Math.floor(l.best);
  const where = zoneAt(p.floor).code;

  l.here = false;
  l.visits++;
  l.best = Math.max(l.best, depth);
  l.bestFloor = Math.max(l.bestFloor, p.floor);
  l.history.push(Math.round(depth * 100) / 100);
  if (l.history.length > 24) l.history.shift();
  l.level += visitGain(sim) * (1 + (deeper ? 1 : 0) + (k.alive ? 0 : 0.4));
  best(sim, 'legendLevel', Math.floor(l.level));
  l.next = now(sim) + secs(B.legendEvery);

  if (!k.alive) {
    l.kos++;
    count(sim, 'legendKOs');
    const by = p.facts.scare || 'the stairs';
    const gold = earn(sim, 'Lunch money', incomeRate(sim) * B.legendBounty);
    p.earned += gold;
    log(sim, 'legend', `${l.name} was knocked out by ${by}. Fans carried him home and left coins on the step.`, { where, gold });
    emit(sim, { t: 'legend', what: 'ko' });
    return;
  }
  if (how === 'fled') {
    log(sim, 'legend', `${l.name} has gone home for a think. He took notes.`, { where });
    emit(sim, { t: 'legend', what: 'fled' });
    return;
  }
  if (!cleared) return;
  if (!ready) {
    const fame = addFame(sim, fameWorth(k) * B.legendFame);
    log(sim, 'legend', `${l.name} got all the way to the bottom, shook your hand and went home. He says he’ll be back when he’s a proper Legend.`, { where, fame });
    emit(sim, { t: 'legend', what: 'clear' });
    return;
  }
  if (sim.offline) {
    // Nobody gets evicted in their sleep.
    log(sim, 'legend', `${l.name} reached your office, but you were out. He left a card. It says “tomorrow”.`, { where });
    return;
  }
  l.atDoor = true;
  log(sim, 'legend', `${l.name} is at the door. He has a sword, and a lawyer.`, { where });
  emit(sim, { t: 'legend', what: 'door' });
}

// ---------------------------------------------------------------------------------------------
// Putting him off
// ---------------------------------------------------------------------------------------------

export function appealCost(sim: Sim, lines?: Line[]): number {
  const base = incomeRate(sim) * B.appealMinutes * 2 ** sim.s.run.legend.appeals;
  lines?.push({ label: `${B.appealMinutes * 2 ** sim.s.run.legend.appeals} minutes of income`, op: '=', value: base, as: 'g' });
  return mod(sim, 'appealCost', base, lines);
}

export const appealsLeft = (sim: Sim): number => B.appeals - sim.s.run.legend.appeals;

export function appeal(sim: Sim): Result {
  const l = sim.s.run.legend;
  if (!l.atDoor) return { ok: false, why: 'Nobody is evicting you. Yet.' };
  if (appealsLeft(sim) <= 0) return { ok: false, why: 'The court has asked you to stop writing.' };
  if (!spend(sim, 'Legal fees', appealCost(sim))) return { ok: false, why: 'You can’t afford the lawyer. The lawyer is upset too.' };
  l.appeals++;
  l.atDoor = false;
  l.level = Math.max(1, l.level - B.appealLevels);
  l.next = now(sim) + secs(B.legendEvery * 1.5);
  log(sim, 'legend', `Appeal granted. ${l.name} has been sent away to fill in a form. He’s rusty already.`);
  return { ok: true };
}

export function holiday(sim: Sim): Result {
  const run = sim.s.run;
  const l = run.legend;
  if (l.here || l.atDoor) return { ok: false, why: 'He’s already here. It would be awkward.' };
  if (l.next - now(sim) > secs(B.legendEvery * 1.5)) return { ok: false, why: 'He’s still on the last one.' };
  if (run.favours < B.holidayFavours) return { ok: false, why: `That costs ${B.holidayFavours} Favours.` };
  run.favours -= B.holidayFavours;
  l.next += secs(B.legendEvery * B.holidayVisits);
  log(sim, 'legend', `${l.name} has won a surprise fishing holiday. He’s sent a postcard. It’s you, drawn from memory, with horns.`);
  return { ok: true };
}
