/**
 * The test bench: `npm run lab`. Fixed layouts against heroes of fixed levels, many parties each,
 * to see how deadly a dungeon is without the noise of a whole game. Used to tune traps and tenants.
 */
import { B, ZONES } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { stat } from '../../src/sim/core';
import { newGame } from '../../src/sim/create';
import { num } from '../../src/sim/format';
import { makeApplicant, refreshTenant } from '../../src/sim/tenants';
import { step } from '../../src/sim/step';
import type { Sim } from '../../src/sim/types';

interface Layout {
  name: string;
  floor: number;
  /** cell -> fixture, or `lair:species:level` */
  rooms: Record<number, string>;
  level: number;
}

const fameFor = (level: number): number => B.guildFame * (2 ** ((level - 1) / B.guildScale) - 1);

function setUp(layout: Layout, seed: number): Sim {
  const sim = newGame(seed);
  const run = sim.s.run;
  for (const key of Object.keys(sim.s.run.unlocked)) void key;
  // Everything on, nobody interrupting.
  for (const id of ['tab.tenants', 'tab.shop', 'tab.build', 'tab.upgrades']) run.unlocked[id] = 0;
  run.legend.next = 1e12;
  run.queue = [];
  dispatch(sim, { do: 'cheat', what: 'gold', n: 1e15 });
  dispatch(sim, { do: 'cheat', what: 'fame', n: 1e9 });
  while (run.floors.length <= layout.floor) {
    const r = dispatch(sim, { do: 'openFloor' });
    if (!r.ok) throw new Error(r.why);
  }
  run.fame = fameFor(layout.level);
  const f = layout.floor;
  for (const [cellText, what] of Object.entries(layout.rooms)) {
    const cell = Number(cellText);
    const room = run.floors[f]!.rooms[cell]!;
    if (!room.dug) dispatch(sim, { do: 'dig', floor: f, cell });
    const [spec, upgrades] = what.split('@');
    const [fix, species, lvl] = spec!.split(':');
    run.unlocked[`fixture.${fix}`] = 0;
    const r = dispatch(sim, { do: 'build', floor: f, cell, fix: fix! });
    if (!r.ok) throw new Error(`${what} at ${cell}: ${r.why}`);
    const level = Number(upgrades ?? 1);
    for (let i = 1; i < level; i++) dispatch(sim, { do: 'upgrade', floor: f, cell });
    if (fix === 'lair') {
      const a = makeApplicant(sim);
      a.species = species!;
      run.applicants.push(a);
      const h = dispatch(sim, { do: 'hire', applicant: a.id, floor: f, cell });
      if (!h.ok) throw new Error(h.why);
      const t = run.tenants.at(-1)!;
      t.level = Number(lvl);
      t.mood = 70;
      refreshTenant(sim, t);
      t.hp = t.maxHp;
    }
  }
  return sim;
}

function trial(layout: Layout, parties: number, seed: number) {
  const sim = setUp(layout, seed);
  const run = sim.s.run;
  let fled = 0;
  let starSum = 0;
  let starN = 0;
  let fameIn = 0;
  let guests = 0;
  const gold0 = stat(sim.s, 'goldEarned');
  const raids0 = stat(sim.s, 'raids');
  let level = 0;
  while (stat(sim.s, 'raids') - raids0 < parties) {
    run.fame = fameFor(layout.level);
    if (run.queue.length === 0) dispatch(sim, { do: 'cheat', what: 'party' });
    if (run.parties.length === 0) {
      const p = run.queue[0]!;
      p.startFloor = layout.floor;
      guests += p.heroes.length;
      level += p.heroes.reduce((n, h) => n + h.level, 0);
      dispatch(sim, { do: 'gates' });
    }
    const fame0 = run.fame;
    step(sim, 5);
    fameIn += run.fame - fame0;
    for (const e of sim.out) {
      if (e.t === 'leave') {
        if (e.how === 'fled') fled++;
      }
      if (e.t === 'review') {
        starSum += e.stars;
        starN++;
      }
    }
    sim.out.length = 0;
    dispatch(sim, { do: 'rearmAll' });
    dispatch(sim, { do: 'collectAll' });
    if (run.parties.length === 0)
      for (const t of run.tenants) {
        t.ko = 0;
        t.hp = t.maxHp;
        t.mood = 70;
      }
    if (sim.s.tick > 1e7) throw new Error('lab: stuck');
  }
  const kills = stat(sim.s, 'kills');
  return {
    deaths: kills / guests,
    fled: fled / parties,
    stars: starSum / Math.max(1, starN),
    fame: fameIn / Math.max(1, guests - kills),
    gold: (stat(sim.s, 'goldEarned') - gold0) / guests,
    level: level / guests,
  };
}

const PATH = [1, 6, 7, 12, 13, 18];
const layouts: Layout[] = [];
const b1 = (name: string, rooms: string[], levels: number[]): void => {
  for (const level of levels) layouts.push({ name, floor: 0, level, rooms: Object.fromEntries(rooms.map((r, i) => [PATH[i]!, r])) });
};
const arg = process.argv[2] ?? 'start';
if (arg === 'start') {
  b1('2 spikes + rat 2', ['spikes', 'spikes', 'lair:rat:2'], [1, 3, 5, 8]);
  b1('3 spikes + rat 3 + goblin 3', ['spikes', 'lair:rat:3', 'spikes', 'lair:goblin:3', 'spikes'], [1, 3, 5, 8, 12]);
  b1('B1 built, level 3', ['spikes@3', 'lair:goblin:6', 'darts@3', 'lair:rat:6', 'blade@3', 'lair:slime:6'], [5, 8, 12, 16]);
  b1('B1 maxed', ['spikes@5', 'lair:goblin:10', 'darts@5', 'lair:rat:10', 'blade@5', 'lair:slime:10'], [8, 12, 16, 20]);
}
console.log('| Layout | Guild lvl | Avg lvl | Died | Fled parties | Stars | Fame/survivor | Gold/hero |');
console.log('|---|---|---|---|---|---|---|---|');
for (const l of layouts) {
  const r = trial(l, Number(process.argv[3] ?? 60), 1);
  console.log(
    `| ${l.name} | ${l.level} | ${r.level.toFixed(1)} | ${Math.round(r.deaths * 100)}% | ${Math.round(r.fled * 100)}% | ${r.stars.toFixed(1)} | ${r.fame.toFixed(2)} | ${num(r.gold)} |`,
  );
}
void ZONES;
