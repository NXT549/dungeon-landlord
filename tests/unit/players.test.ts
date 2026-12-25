/** A year with everybody the soak plays as (`npm run soak` gives them nine), and proof that whoever's looking over their shoulders can see. */
import { describe, expect, it } from 'vitest';
import { LEASE_LIST } from '../../src/data';
import { create, type Sim } from '../../src/sim';
import { PLAYERS, roundTrip } from '../../tools/sim/players';
import { fault, watch } from '../../tools/sim/watch';
import { game } from './helpers';
import { YEAR } from './run';

describe('a year with', () => {
  it.each(Object.keys(PLAYERS).map((who, i) => ({ who, lease: LEASE_LIST[i % LEASE_LIST.length]!.id, seed: 40 + i })))('the $who, on the $lease lease', ({ who, lease, seed }) => {
    const sim = create({ seed, lease, name: 'Test' });
    const { daily, hourly } = PLAYERS[who]!.sit(seed);
    watch(sim, YEAR, (at) => {
      daily(at);
      at.out.length = 0;
    }, hourly);
    expect(roundTrip(sim)).toBeNull();
    expect(sim.s.over === null || sim.s.tick < YEAR * 24).toBe(true);
  });
});

describe('the watcher', () => {
  it('notices money from nowhere, and says which day', () => {
    let day = 0;
    const run = (extra: number) => (): void => watch(game(), 3, (sim) => {
      if (++day === 1) sim.s.coin += extra;
    });
    expect(run(0)).not.toThrow();
    day = 0;
    expect(run(1)).toThrow(/^Day 2: the books are out by (1|0\.9999)/);
  });

  it.each<[string, (sim: Sim) => void, RegExp]>([
    ['a number that isn’t one, however deep', (sim) => void (sim.s.markets.ashby.wool.s = NaN), /\.markets\.ashby\.wool\.s is NaN/],
    ['less than nothing in the stores', (sim) => void (sim.s.stock.wool = -1), /-1 wool in stores/],
    ['more in them than they hold', (sim) => void (sim.s.stock.wool = 1e4), /10000 wool in stores that hold/],
    ['a purse with a hole in it', (sim) => void (sim.s.settlers[0]!.coin = -4), /has -4 marks/],
    ['somebody happier than people get', (sim) => void (sim.s.settlers[0]!.mood = 101), /mood is 101/],
    ['a loan nobody collected', (sim) => void sim.s.loans.push({ id: 900, lender: 'abbey', borrowed: 10, owed: 10, rate: 0, due: sim.s.tick - 48 }), /a loan from abbey was due/],
    ['news that should have finished', (sim) => void sim.s.events.push({ id: 'talk', until: sim.s.tick - 1, by: 1 }), /the end of the talk was due/],
    ['a save that wouldn’t open', (sim) => void (sim.s.rank = 1.5), /rank/],
  ])('notices %s', (_, spoil, says) => {
    const sim = game();
    expect(fault(sim)).toBeNull();
    spoil(sim);
    expect(fault(sim)).toMatch(says);
  });
});
