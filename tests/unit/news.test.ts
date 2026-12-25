/** Whether whatever's going on can be seen on the island, and what the weather's doing meanwhile. */
import { h, type ComponentChildren } from 'preact';
import { describe, expect, it, vi } from 'vitest';
import { B, EVENTS, SEASONS, TOWNS, type EventId, type TownId } from '../../src/data';
import { caseFor } from '../../src/render/art/Textures';
import { REACH, changed } from '../../src/render/board/Island';
import { goingOnAt, seenAt, viewOf } from '../../src/render/board/Land';
import { sameAgain } from '../../src/render/board/Movers';
import { FOOT } from '../../src/render/board/geometry';
import { WHERE, itemsOf, sceneOf, type Scene } from '../../src/render/board/news';
import { OCCASIONS, Occasion } from '../../src/render/board/occasions';
import { NOWHERE, both, set, type Box, type Mark } from '../../src/render/press';
import { DRY, SEASONS as INKS } from '../../src/render/seasons';
import { finish } from '../../src/render/spare';
import { SKIES, skyOf, skyOn, type Sky } from '../../src/render/weather';
import { HEXES, hours, raise, type Sim } from '../../src/sim';
import { hexText } from '../../src/ui/say';
import { play } from '../../tools/sim/bot';
import { built, game } from './helpers';
import { YEAR, run } from './run';

vi.mock('../../src/render/art', () => ({ portraitUrl: () => '', sitFor: () => Promise.resolve() }));

const ALL = Object.keys(EVENTS) as EventId[];
const starts = (sim: Sim, id: EventId, more: { town?: TownId; by?: number } = {}): void => void sim.s.events.push({ id, until: sim.s.tick + hours(9), ...more });
const news = (sim: Sim) => itemsOf(viewOf(sim).news);

describe('the news', () => {
  it('has a picture of everything, or somewhere else to see it', () => {
    const scenes = new Set<string>(['gripe', 'party']);
    for (const id of ALL) if (!('seen' in WHERE[id])) scenes.add(sceneOf({ id }));
    expect(Object.keys(OCCASIONS).sort()).toEqual([...scenes].sort());
  });

  it('can print them all, whatever colour the ground is, without going over the next hex', () => {
    const wrong: string[] = [];
    for (const scene of Object.keys(OCCASIONS) as Scene[])
      for (const town of scene === 'embargo' ? (Object.keys(TOWNS) as TownId[]) : [undefined])
        INKS.forEach((_, inks) => {
          const marks: Mark[] = [];
          const art: ComponentChildren = h('g', { transform: `translate(0 ${FOOT})` }, h(Occasion, { id: scene, town }));
          finish(set(art, caseFor(inks), marks, false));
          const box = marks.reduce<Box>((all, m) => both(all, m.box), NOWHERE);
          if (marks.length < 5 || box[0] < REACH[0] || box[1] < REACH[1] || box[2] > REACH[2] || box[3] > REACH[3]) wrong.push(`${scene} ${town ?? ''} ${inks}: ${marks.length} marks, ${box.map(Math.round).join()}`);
        });
    expect(wrong).toEqual([]);
  });

  it('finds room for all of it at once, on anybody’s island', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const sim = game(seed);
      for (const what of ['farm', 'sheepfold', 'weaver', 'mill', 'well', 'yard', 'market'] as const) built(sim, what);
      for (const id of ALL) starts(sim, id);
      const [seen, taken] = [news(sim), new Set<number>()];
      for (const id of ALL) if (!('seen' in WHERE[id])) expect(seen.map((n) => n.scene), `${seed}`).toContain(id);
      for (const { at, scene } of seen) {
        const spot = WHERE[scene === 'gripe' ? 'talk' : scene];
        const b = sim.s.buildings.find((x) => x.at === at);
        expect(sim.s.land[at]!.t, scene).not.toBe('water');
        if ('in' in spot) {
          expect(b?.what, scene).toBe(spot.in);
          continue;
        }
        expect(b, scene).toBeUndefined();
        expect(taken.has(at), `${scene} on top of something else`).toBe(false);
        taken.add(at);
        if ('on' in spot && spot.on === 'wood') expect(sim.s.land[at]!.t).toBe('forest');
      }
    }
  });

  it('has a party in whatever room is left, and moves nobody over for it', () => {
    for (const seed of [1, 2, 3, 4]) {
      const sim = game(seed);
      built(sim, 'market');
      for (const id of ['fair', 'bees', 'pilgrims'] as const) starts(sim, id);
      const [before, after] = [viewOf(sim), viewOf(sim, true)];
      const party = itemsOf(after.news).filter((n) => n.scene === 'party');
      expect(party).toHaveLength(1);
      expect(itemsOf(after.news).filter((n) => n.scene !== 'party')).toEqual(itemsOf(before.news));
      expect(itemsOf(before.news).map((n) => n.at)).not.toContain(party[0]!.at);
      expect(sim.plan.at[party[0]!.at]).toBeUndefined();
      // And it's only the once.
      expect(changed(after, before)).toEqual([party[0]!.at]);
    }
    // There's one even when nothing else has ever happened.
    expect(itemsOf(viewOf(game(5), true).news).map((n) => n.scene)).toEqual(['party']);
  });

  it('keeps to its place until somebody wants to build there, and then moves over', () => {
    const sim = game(2);
    built(sim, 'market');
    starts(sim, 'fair');
    starts(sim, 'bees');
    const at = seenAt(sim, 'fair')!;
    const bees = seenAt(sim, 'bees')!;
    expect(at).not.toBe(bees);
    const before = viewOf(sim);
    // Something a long way off makes no difference.
    const far = Array.from({ length: HEXES }, (_, i) => i).filter((i) => sim.s.land[i]!.t === 'meadow' && !sim.plan.at[i] && i !== at && i !== bees).at(-1)!;
    raise(sim, 'cottage', far, 0);
    expect(seenAt(sim, 'fair')).toBe(at);
    raise(sim, 'cottage', at, 0);
    const after = seenAt(sim, 'fair')!;
    expect(after).not.toBe(at);
    // And both places get printed again.
    expect(changed(before, viewOf(sim))).toEqual(expect.arrayContaining([at, after, far]));
    sim.s.events = [];
    expect(viewOf(sim).news).toBe('');
  });

  it('says what it is to anybody who asks', () => {
    const sim = game(4);
    starts(sim, 'fair');
    starts(sim, 'embargo', { town: 'cragfast' });
    const at = seenAt(sim, 'fair')!;
    expect(goingOnAt(sim, at).map((e) => e.id)).toEqual(['fair']);
    expect(hexText(sim, at)).toBe('Charter fair, for 9 more days.');
    expect(news(sim).find((n) => n.scene === 'embargo')?.town).toBe('cragfast');
    // Weather isn't anywhere in particular.
    starts(sim, 'frost');
    expect(seenAt(sim, 'frost')).toBeUndefined();
    const mill = built(sim, 'mill');
    starts(sim, 'sleepless');
    expect(hexText(sim, mill.at)).toMatch(/^Mill\. .+\. .+, for 9 more days\.$/);
  });

  it('can tell a compliment from a complaint', () => {
    const sim = game(5);
    starts(sim, 'talk', { by: 2 });
    expect(news(sim).map((n) => n.scene)).toEqual(['talk']);
    sim.s.events = [];
    starts(sim, 'talk', { by: -2 });
    expect(news(sim).map((n) => n.scene)).toEqual(['gripe']);
    expect(seenAt(sim, 'talk')).toBeDefined();
  });

  it('always has somewhere to go in a real game', () => {
    const missed = new Set<string>();
    let looked = 0;
    run(game(7), 4, (sim) => {
      play(sim);
      const there = news(sim);
      for (const e of sim.s.events) {
        const spot = WHERE[e.id];
        if ('seen' in spot || ('in' in spot && !sim.s.buildings.some((b) => b.what === spot.in && b.level > 0 && !b.hurt))) continue;
        looked++;
        if (!there.some((n) => n.scene === sceneOf(e))) missed.add(e.id);
      }
    });
    expect([...missed]).toEqual([]);
    expect(looked).toBeGreaterThan(YEAR);
  });
});

describe('the weather', () => {
  it('is the same every time you look, and there’s some of each', () => {
    const seen = SEASONS.map(() => new Set<Sky>());
    for (let day = 0; day < YEAR * 20; day++) {
      const season = Math.floor(day / B.DAYS) % 4;
      const sky = skyOn(11, day, season);
      expect(skyOn(11, day, season)).toBe(sky);
      seen[season]!.add(sky);
    }
    expect(seen.map((s) => [...s].sort())).toEqual([
      ['blossom', 'clear', 'cloud', 'rain'],
      ['clear', 'cloud', 'rain'],
      ['clear', 'cloud', 'leaves', 'rain'],
      ['clear', 'cloud', 'snow'],
    ]);
    // Two islands don't have it alike.
    expect(Array.from({ length: 48 }, (_, d) => skyOn(1, d, 0))).not.toEqual(Array.from({ length: 48 }, (_, d) => skyOn(2, d, 0)));
  });

  it('does as the news says it’s doing, and has something said about it', () => {
    const sim = game(8);
    starts(sim, 'drought');
    expect(skyOf(sim)).toBe('clear');
    starts(sim, 'frost');
    expect(skyOf(sim)).toBe('blizzard');
    for (const text of Object.values(SKIES)) expect(text).toMatch(/\.$/);
  });

  it('has the same inks to print everything in, wet or dry', () => {
    expect(INKS).toHaveLength(SEASONS.length + 1);
    for (const inks of INKS) expect(Object.keys(inks).sort()).toEqual(Object.keys(INKS[0]!).sort());
    expect(INKS[DRY]!['--meadow']).not.toBe(INKS[1]!['--meadow']);
  });
});

describe('people walking about, when there isn’t room for them all', () => {
  const people = (...ids: number[]): { id: number }[] => ids.map((id) => ({ id }));

  it('are the same people as a moment ago, for as long as they’re still going', () => {
    const at = (list: { id: number }[], was: number[], most = 3): number[] => sameAgain(list, new Set(was), most).map((p) => p.id);
    expect(at(people(1, 2, 3, 4, 5), [])).toEqual([1, 2, 3]);
    // Somebody new who comes before them doesn't push anybody off.
    expect(at(people(8, 1, 2, 3, 4, 5), [1, 2, 3])).toEqual([1, 2, 3]);
    // When one stops, whoever's next fills the gap, and nobody changes places.
    expect(at(people(8, 1, 3, 4, 5), [1, 2, 3])).toEqual([8, 1, 3]);
    expect(at(people(1, 3), [1, 2, 3])).toEqual([1, 3]);
    // With less room, somebody has to go.
    expect(at(people(1, 2, 3, 4), [2, 3, 4], 2)).toEqual([2, 3]);
    expect(at([], [1])).toEqual([]);
  });
});
