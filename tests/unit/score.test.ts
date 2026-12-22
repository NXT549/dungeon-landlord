import { describe, expect, it } from 'vitest';
import { composer, type Bar, type Mood } from '../../src/audio/score';
import { newGame } from '../../src/sim/create';
import { rnd } from '../../src/sim/rng';

const write = (seed: number, bars: number, mood: (i: number) => Mood = () => 'home'): Bar[] => {
  const { s } = newGame(seed);
  const score = composer(() => rnd(s, 'world'));
  return Array.from({ length: bars }, (_, i) => score.next(mood(i)));
};
/** A piece is this many bars, with its rest. */
const PIECE = 40 + 4;
const all = [1, 2, 3, 4, 5].flatMap((seed) => write(seed, PIECE * 6, (i) => (Math.floor(i / 20) % 2 ? 'war' : 'home')));

describe('the score', () => {
  it('stays in time, in range and quiet', () => {
    for (const bar of all) {
      expect(bar.seconds).toBeGreaterThan(1.5);
      expect(bar.seconds).toBeLessThan(4);
      for (const n of bar.notes) {
        expect(n.at).toBeGreaterThanOrEqual(0);
        expect(n.at * bar.beat).toBeLessThan(bar.seconds);
        expect(n.loud).toBeGreaterThan(0);
        expect(n.loud).toBeLessThanOrEqual(1);
        if (n.voice === 'bass') expect(n.pitch >= 41 && n.pitch <= 52).toBe(true);
        if (n.voice === 'bell' || n.voice === 'pluck') expect(n.pitch >= 48 && n.pitch <= 96).toBe(true);
      }
    }
  });

  it('never holds a note right beside one of the chord', () => {
    for (const bar of all) {
      const chord = bar.notes.filter((n) => n.voice === 'pluck' && n.loud < 0.36).map((n) => n.pitch);
      const tune = bar.notes.filter((n) => n.loud > 0.45 && n.long >= 1 && (n.voice === 'bell' || n.voice === 'pluck'));
      for (const t of tune) if (!chord.some((c) => (c - t.pitch) % 12 === 0)) expect(chord.some((c) => Math.abs(c - t.pitch) % 12 === 1 || Math.abs(c - t.pitch) % 12 === 11), `${t.pitch} over ${chord}`).toBe(false);
    }
  });

  it('costs little to play: never more than a couple of dozen notes a bar', () => {
    expect(Math.max(...all.map((b) => b.notes.length))).toBeLessThanOrEqual(24);
  });

  it('stops for breath between pieces, and never for long', () => {
    const quiet = write(1, PIECE * 4).map((b) => b.notes.length === 0);
    const rests = quiet.map(String).join('').split('false').filter(Boolean);
    expect(rests).toEqual(Array(4).fill('true'.repeat(4)));
  });

  it('doesn’t repeat itself from one piece to the next', () => {
    const tune = (from: number): string =>
      JSON.stringify(write(7, PIECE * 8).slice(from * PIECE + 4, from * PIECE + 12).map((b) => b.notes.map((n) => [n.voice, n.pitch])));
    expect(new Set(Array.from({ length: 8 }, (_, i) => tune(i))).size).toBe(8);
  });

  it('brings the drum in for a war, at the next phrase, and sends it home after', () => {
    const drum = write(3, 28, (i) => (i >= 10 && i < 18 ? 'war' : 'home')).map((b) => b.notes.some((n) => n.voice === 'drum'));
    expect(drum.indexOf(true)).toBe(12);
    expect(drum.lastIndexOf(true)).toBe(19);
  });
});
