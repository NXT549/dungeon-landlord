import { describe, expect, it } from 'vitest';
import { an, listed, num, percent, plural, the } from '../../src/sim';
import { bundle, marks, signed, tenth, whole } from '../../src/ui/say';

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
