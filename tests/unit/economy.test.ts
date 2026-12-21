import { describe, expect, it } from 'vitest';
import { B } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { buzz, demand, earn, minuteTick, spend, ticket, upkeep } from '../../src/sim/economy';
import { quietGame } from './helpers';

describe('economy', () => {
  it('every coin in and out is in the ledger', () => {
    const sim = quietGame(1, 100);
    const run = sim.s.run;
    earn(sim, 'Tickets', 40);
    expect(run.gold).toBe(140);
    expect(spend(sim, 'Building', 60)).toBe(true);
    expect(spend(sim, 'Building', 1000)).toBe(false);
    expect(run.gold).toBe(80);
    expect(run.ledger.inn.Tickets).toBe(40);
    expect(run.ledger.out.Building).toBe(60);
  });

  it('bills never take you below zero', () => {
    const sim = quietGame(1, 1e6);
    // Fill the floor so upkeep is due.
    for (let cell = 0; cell < B.W * B.H; cell++) {
      dispatch(sim, { do: 'dig', floor: 0, cell });
      dispatch(sim, { do: 'build', floor: 0, cell, fix: 'sign' });
      dispatch(sim, { do: 'build', floor: 0, cell, fix: 'spikes' });
    }
    expect(upkeep(sim)).toBeGreaterThan(0);
    sim.s.run.gold = 0.5;
    minuteTick(sim);
    expect(sim.s.run.gold).toBeGreaterThanOrEqual(0);
  });

  it('Buzz peaks in the sweet spot and falls off on both sides', () => {
    const sim = quietGame();
    const at = (share: number): number => {
      sim.s.run.outcomes = Array.from({ length: B.buzzWindow }, (_, i) => (i < Math.round(share * B.buzzWindow) ? 1 : 0));
      return buzz(sim).value;
    };
    const safe = at(0);
    const sweet = at(0.45);
    const deadly = at(1);
    expect(safe).toBeCloseTo(B.buzzLow, 5);
    expect(sweet).toBeCloseTo(B.buzzPeak, 5);
    expect(deadly).toBeCloseTo(B.buzzHigh, 5);
    expect(sweet).toBeGreaterThan(safe);
    expect(sweet).toBeGreaterThan(deadly);
  });

  it('a higher price earns more per ticket but brings fewer customers', () => {
    const sim = quietGame();
    const cheap = { ticket: ticket(sim, 0), demand: demand(sim) };
    dispatch(sim, { do: 'fee', value: 2 });
    expect(ticket(sim, 0)).toBeGreaterThan(cheap.ticket);
    expect(demand(sim)).toBeLessThan(cheap.demand);
  });

  it('there is always someone in the queue eventually', () => {
    const sim = quietGame();
    sim.s.run.outcomes = Array.from({ length: B.buzzWindow }, () => 1);
    dispatch(sim, { do: 'fee', value: 3 });
    expect(demand(sim)).toBeGreaterThanOrEqual(B.minDemand);
  });
});
