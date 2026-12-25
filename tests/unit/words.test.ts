import { describe, expect, it } from 'vitest';
import { GOALS, type Condition } from '../../src/data';
import { an, listed, num, percent, plural, refresh, tally, the } from '../../src/sim';
import { better, bundle, headway, marks, seasonText, signed, tenth, whole } from '../../src/ui/say';
import { built, game } from './helpers';

// Small, but every sentence in the game is made of them.
describe('words and figures', () => {
  it('count one thing as one thing', () => {
    expect([0, 1, 2, 1200].map((n) => plural(n, 'day'))).toEqual(['0 days', '1 day', '2 days', '1,200 days']);
    expect([marks(1), marks(2.44), marks(1234.5)]).toEqual(['1 mark', '2.4 marks', '1,234.5 marks']);
  });

  it('round the way a treasurer would, with a proper minus', () => {
    expect([whole(12.9), whole(-0.5), whole(1e6)]).toEqual(['12', '−1', '1,000,000']);
    expect([signed(12.4), signed(-12.6), signed(0.2)]).toEqual(['+12', '−13', '0']);
    expect([tenth(0.05), tenth(3), num(1234.5), percent(0.055)]).toEqual(['0.1', '3', '1,234.5', '6%']);
  });

  it('pick the right article', () => {
    expect([an('iron mine'), an('village charter')]).toEqual(['an iron mine', 'a village charter']);
    expect([the('The Abbey'), the('Bardolf & Sons')]).toEqual(['the Abbey', 'Bardolf & Sons']);
  });

  it('make a list of a load', () => {
    expect(bundle({})).toBe('nothing');
    expect(bundle({ timber: 6 })).toBe('6 timber');
    expect(bundle({ timber: 6, ore: 2, tools: 1 })).toBe('6 timber, 2 iron ore and 1 tools');
    expect(listed(['meadow', 'soil'], 'or')).toBe('meadow or soil');
  });
});

describe('how far along the steward’s idea is', () => {
  const goal = (id: string): Condition => GOALS.find((g) => g.id === id)!.done;

  it('is what’s missing, for a charter, and what’s been done, for anything else that takes a while', () => {
    const sim = game();
    expect(headway(sim, goal('village'))).toBe('You need 6 more settlers');
    sim.s.coin = 0;
    expect(headway(sim, goal('village'))).toBe('You need 200 more marks');
    expect(headway(sim, goal('bread'))).toBe('');
    tally(sim, 'made.bread', 12.7);
    expect(headway(sim, goal('bread'))).toBe('12 so far');
    // It's nothing to go on about when there's only one of it to do.
    expect(headway(sim, goal('sale'))).toBe('');
  });

  it('is a great work, or the rest of one, once there’s nothing else', () => {
    const sim = game();
    Object.assign(sim.s, { rank: 3, coin: 1e6, standing: 100, settlers: Array.from({ length: 60 }, () => sim.s.settlers[0]!) });
    expect(headway(sim, goal('freehold'))).toBe('You need a great work');
    built(sim, 'minster').level = 1;
    expect(headway(sim, goal('freehold'))).toBe('You need to finish your great work');
  });

  it('is on its way, once it’s been begun', () => {
    const sim = game();
    expect(headway(sim, goal('food'))).toBe('');
    built(sim, 'fishery').level = 0;
    refresh(sim);
    expect(headway(sim, goal('food'))).toBe('It’s on its way');
  });
});

it('says when, and what for', () => {
  expect([seasonText(0), seasonText(3), seasonText(22)]).toEqual(['the spring of year 1', 'the winter of year 1', 'the autumn of year 6']);
  expect(better('farm')).toBe('12% more an hour, and room for one more hand. It stays open meanwhile.');
  expect([better('storehouse'), better('yard')]).toEqual([expect.stringMatching(/^Room for \d+ more of everything\.$/), expect.stringMatching(/^Room for \d+ more loads on the carts\.$/)]);
});
