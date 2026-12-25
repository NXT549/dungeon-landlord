/** What's left when an island's finished with, and what differs from one to the next. */
import { describe, expect, it } from 'vitest';
import { memento } from '../../src/app/showpiece';
import { B, BUILDINGS, CLAUSES, GOALS, HEIRLOOMS, HEIRLOOM_LIST, LEASES, TRAIT_LIST, type HeirloomId } from '../../src/data';
import { viewOf } from '../../src/render/board/Land';
import {
  NEXT, create, deedOf, dispatch, goals, heyday, hint, inFull, inOtherWords, keep, mapOf, noRecords, readRecords, record, refresh, seasoned, strike, times, traitOf, valuation, win,
  writeRecords, type Deed, type Line, type Sim,
} from '../../src/sim';
import { broken, built, days, game, ok, why } from './helpers';

/** A colony somebody has done something with. */
function owned(seed = 1): Sim {
  const sim = game(seed);
  for (const what of ['well', 'market', 'minster'] as const) built(sim, what);
  sim.s.rank = 4;
  sim.s.shown = [{ of: 'farm', by: 'Somebody', day: 3 }];
  win(sim, 'charter');
  return sim;
}

describe('an island', () => {
  it('is known for the same thing every time, and somebody gets each of them', () => {
    const seen = Array.from({ length: 1200 }, (_, i) => traitOf(i + 1));
    for (const { id } of TRAIT_LIST) expect(seen.filter((t) => t === id).length, id).toBeGreaterThan(60);
    const sim = create({ seed: 7, lease: 'fair', name: '' });
    expect(sim.s.trait).toBe(traitOf(7));
    expect(create({ seed: 7, lease: 'hard', name: 'Another' }).s.trait).toBe(sim.s.trait);
  });

  it('is what it’s known for, and what the lease says, in the working of every sum', () => {
    const lines: Line[] = [];
    const sim = game(1, 'hard');
    sim.s.trait = 'crossing';
    expect(times(sim, 'visits', lines)).toBeCloseTo(1.5 * 1.5);
    expect(lines.map((l) => l.text)).toEqual(['Hard lease', 'Passing trade']);
    expect(times(game(1, 'fair'), 'visits')).toBe(1);
  });
});

describe('something from the last one', () => {
  it('is there on the first morning, and it’s what it says it is', () => {
    const without = game(1);
    const deeds = (sim: Sim): number => sim.s.land.filter((tile) => tile.own).length;
    for (const { id, brings = {}, effects } of HEIRLOOM_LIST) {
      const sim = create({ seed: 1, lease: 'fair', name: '', heirloom: id });
      expect(sim.s.coin - without.s.coin, id).toBeCloseTo(brings.marks ?? 0, 9);
      expect(sim.s.standing - without.s.standing, id).toBeCloseTo(brings.standing ?? 0, 9);
      expect(deeds(sim) - deeds(without), id).toBe(brings.land ?? 0);
      for (const g of Object.keys(sim.s.stock) as (keyof typeof sim.s.stock)[]) expect(sim.s.stock[g] - without.s.stock[g], `${id}: ${g}`).toBeCloseTo(brings.goods?.[g] ?? 0, 9);
      expect(Object.keys(brings).length + (effects?.length ?? 0), id).toBeGreaterThan(0);
      // Nobody's given a bit of sea, or a hex with nothing of theirs next to it.
      expect(sim.s.land.filter((tile, at) => tile.own && !NEXT[at]!.some((n) => sim.s.land[n]!.own)), id).toEqual([]);
      expect(broken(sim), id).toBeNull();
      days(sim, 2);
      expect(broken(sim), id).toBeNull();
    }
  });
});

describe('the small print', () => {
  it('takes what it won’t allow off the steward’s list, without paying for it', () => {
    const at = (id: string): number => GOALS.findIndex((g) => g.id === id);
    for (const [clause, goal] of [['dry', 'tavern'], ['silence', 'seat']] as const) {
      const sim = create({ seed: 1, lease: 'fair', name: '', clauses: [clause] });
      sim.s.goal = at(goal);
      const { coin } = sim.s;
      goals(sim);
      expect(GOALS[sim.s.goal]!.id, clause).toBe(GOALS[at(goal) + 1]!.id);
      expect(sim.s.coin).toBe(coin);
      expect(sim.out).toEqual([]);
    }
  });

  it('says why not', () => {
    const sim = create({ seed: 1, lease: 'fair', name: '', clauses: ['dry'] });
    sim.s.rank = 2;
    sim.s.coin = 9000;
    for (const what of ['brewhouse', 'tavern'] as const) expect(why(dispatch(sim, { t: 'place', what, at: 50 }))).toBe('The lease doesn’t allow it. That’ll be the dry clause.');
  });
});

describe('the steward', () => {
  it('drops a subject after a year, but never a charter', () => {
    const sim = game();
    const from = GOALS.findIndex((g) => g.id === 'stall');
    sim.s.goal = from;
    days(sim, 1);
    expect(sim.s.goal).toBe(from);
    sim.s.goalSince -= B.NAG;
    goals(sim);
    expect(sim.s.goal).toBe(from + 1);
    // The next one gets as long as the last did.
    goals(sim);
    expect(sim.s.goal).toBe(from + 1);
    sim.s.goal = GOALS.findIndex((g) => g.id === 'village');
    sim.s.goalSince = -500;
    goals(sim);
    expect(GOALS[sim.s.goal]!.id).toBe('village');
  });

  it('mentions an order that would sell what you’re meant to be keeping', () => {
    const sim = game();
    const fuel = GOALS.find((g) => g.id === 'fuel')!;
    expect(hint(sim, fuel)).toBe(fuel.hint);
    ok(sim, { t: 'order', good: 'firewood', order: { keep: 40, sell: true, buy: false } });
    expect(hint(sim, fuel)).toMatch(/orders to sell anything over 40, though/);
    ok(sim, { t: 'order', good: 'firewood', order: { keep: 90, sell: true, buy: false } });
    expect(hint(sim, fuel)).toBe(fuel.hint);
  });
});

describe('handing over', () => {
  it('has to wait until it’s yours, and then it’s the end of it', () => {
    const sim = game();
    expect(why(dispatch(sim, { t: 'retire' }))).toMatch(/isn’t yours/);
    win(sim, 'prince');
    sim.out = [];
    ok(sim, { t: 'retire' });
    expect(sim.s.over).toBe('given');
    expect(sim.out).toEqual([{ t: 'over', how: 'given' }]);
    const { tick } = sim.s;
    days(sim, 2);
    expect(sim.s.tick).toBe(tick);
    expect(dispatch(sim, { t: 'retire' }).ok).toBe(false);
  });

  it('is worth what its lines come to, and more for a harder lease', () => {
    const lines: Line[] = [];
    const sim = owned();
    sim.s.lease = 'hard';
    sim.s.clauses = ['winter', 'share'];
    const value = valuation(sim, lines);
    expect(value).toBe(Math.round(lines.reduce((n, l) => (n + (l.add ?? 0)) * (l.mul ?? 1), 0)));
    expect(lines.map((l) => l.text)).toEqual(expect.arrayContaining(['The freehold', 'How long you’ve had it', 'What’s on show in the Hall', 'Hard lease', 'The long winter']));
    sim.s.lease = 'fair';
    sim.s.clauses = [];
    const plain = valuation(sim);
    expect(value / plain).toBeCloseTo(1.3 * (1 + CLAUSES.winter.worth) * (1 + CLAUSES.share.worth), 1);
    sim.s.won = null;
    expect(valuation(sim)).toBeLessThan(plain - B.VALUE.charter);
  });

  it('goes down a little for every year you hang on, whatever the island does meanwhile', () => {
    const sim = owned();
    const YEAR = 4 * B.DAYS * B.HOURS;
    const at = (years: number): number => {
      sim.s.tick = years * YEAR;
      return valuation(sim);
    };
    expect(at(5) - at(7)).toBe(2 * B.VALUE.year);
    // It doesn't stop when the welcome runs out, either.
    const lines: Line[] = [];
    expect(at(B.VALUE.years) - at(B.VALUE.years + 3)).toBe(3 * B.VALUE.year);
    valuation(sim, lines);
    expect(lines.find((l) => l.text === 'How long you’ve had it')?.add).toBe(-3 * B.VALUE.year);
  });

  it('had its best days, and somebody was writing down when they were', () => {
    const sim = owned();
    sim.s.ledger.past = [];
    sim.s.won!.day = 2 * B.DAYS;
    /** A season's end, as the books have it. */
    const past = (n: number, value?: number): void => void sim.s.ledger.past.push({ n, book: {}, coin: 0, worth: 0, people: 10, ...(value === undefined ? {} : { value }) });
    expect(heyday(sim)).toBeNull();
    // It wasn't yours to hand over, and nobody kept a note of it before there was a valuer to.
    past(1, 900);
    past(2);
    expect(heyday(sim)).toBeNull();
    past(3, 300);
    past(4, 420);
    past(5, 410);
    expect(heyday(sim)).toEqual({ n: 4, value: 420 });
    sim.s.won = null;
    expect(heyday(sim)).toBeNull();
  });

  it('is valued at the end of every season', () => {
    const sim = game();
    days(sim, B.DAYS * 2);
    expect(sim.s.ledger.past).toHaveLength(2);
    expect(sim.s.ledger.past.at(-1)!.value).toBe(valuation(sim));
  });

  it('counts every stage of every great work', () => {
    const sim = owned();
    sim.s.rank = 4;
    const was = valuation(sim);
    const work = built(sim, 'lighthouse');
    work.level = 3;
    refresh(sim);
    const lines: Line[] = [];
    expect(valuation(sim, lines)).toBeGreaterThanOrEqual(was + 3 * B.VALUE.stage);
    expect(lines.find((l) => l.text === 'Something to look at')?.add).toBe(sim.s.buildings.filter((b) => BUILDINGS[b.what].stages).reduce((n, b) => n + b.level, 0) * B.VALUE.stage);
  });

  it('never comes to less than nothing', () => {
    const sim = game();
    sim.s.settlers = [];
    sim.s.coin = -4000;
    expect(valuation(sim)).toBeGreaterThanOrEqual(0);
    expect(inOtherWords(valuation(sim))).toBe('a rock, with weather');
  });
});

describe('the records', () => {
  const deed = (change: Partial<Deed> = {}): Deed => ({ ...deedOf(owned()), ...change });

  it('keep the island as it was', () => {
    const sim = owned();
    const d = deedOf(sim);
    const map = mapOf(d);
    expect(map.map((h) => h.t)).toEqual(sim.s.land.map((tile) => tile.t));
    expect(map.map((h) => h.own)).toEqual(sim.s.land.map((tile) => tile.own));
    for (const b of sim.s.buildings) expect(map[b.at], b.what).toMatchObject({ on: b.what, grade: b.level });
    const [was, is] = [viewOf(sim), viewOf(memento(d))];
    expect(is.letters).toBe(was.letters);
    expect(is.own).toBe(was.own);
    const standing = (works: string): string[] => works.split(' ').map((w) => w.split(':').slice(0, 2).join(':')).sort();
    expect(standing(is.works)).toEqual(standing(was.works));
  });

  it('offer three things for an island you hand over, and none for one you lose', () => {
    const r = record(noRecords(), deed());
    expect(new Set(r.offered).size).toBe(B.KEEPSAKES);
    expect(seasoned(r)).toBe(true);
    const mine = keep(r, r.offered[1]!);
    expect(mine).toMatchObject({ heirlooms: [r.offered[1]], offered: [] });
    // Nothing that isn't on offer, and nothing twice.
    expect(keep(mine, r.offered[0]!)).toBe(mine);
    for (let i = 0; i < 40; i++) expect(record(mine, deed({ days: 900 + i, won: { day: i, how: 'prince' } })).offered).not.toContain(r.offered[1]);
    const lost = record(noRecords(), deed({ how: 'broke', won: null }));
    expect(lost.offered).toEqual([]);
    expect(seasoned(lost)).toBe(false);
  });

  it('offer what’s left when there’s hardly anything', () => {
    const heirlooms = HEIRLOOM_LIST.map((h) => h.id);
    const last = heirlooms.pop() as HeirloomId;
    expect(record({ ...noRecords(), heirlooms }, deed()).offered).toEqual([last]);
    expect(record({ ...noRecords(), heirlooms: [...heirlooms, last] }, deed()).offered).toEqual([]);
  });

  it('have an island once, however many times somebody goes back and does it again', () => {
    const once = record(noRecords(), deed({ value: 300 }));
    const spent = keep(once, once.offered[0]!);
    const again = record(spent, deed({ value: 340, days: 700 }));
    expect(again.islands).toHaveLength(1);
    expect(again.islands[0]!.value).toBe(340);
    expect(again.offered).toEqual([]);
    expect(record(again, deed({ value: 200, days: 800 })).islands[0]!.value).toBe(340);
    // A different colony on the same island is another matter.
    expect(record(again, deed({ name: 'Other' })).islands).toHaveLength(2);
  });

  it('forget that you lost, if you go back to before you did', () => {
    const sim = game();
    days(sim, 5);
    const lost = record(noRecords(), { ...deedOf(sim), how: 'empty', days: 9 });
    expect(strike(lost, sim.s).islands).toEqual([]);
    // Not one that was lost before that, or another island, or one that was handed over.
    for (const change of [{ days: 2 }, { seed: 2 }, { how: 'given' as const }]) {
      const r = { ...lost, islands: [{ ...lost.islands[0]!, ...change }] };
      expect(strike(r, sim.s).islands).toHaveLength(1);
    }
  });

  it('run out of room, and lose the one nobody would miss', () => {
    let r = noRecords();
    for (let i = 0; i < B.RECORDS + 3; i++) r = record(r, deed({ seed: i + 1, value: i === 7 ? 1 : 100 + i }));
    expect(r.islands).toHaveLength(B.RECORDS);
    expect(r.islands.some((d) => d.value === 1)).toBe(false);
    expect(r.islands.at(-1)!.seed).toBe(B.RECORDS + 3);
  });

  it('come back as they were written, and lose no more than the page that’s spoilt', () => {
    const r = record(keep(record(noRecords(), deed()), 'mule'), deed({ seed: 5, how: 'broke', won: null, trait: 'herring' }));
    expect(readRecords(writeRecords(r))).toEqual(r);
    for (const text of [null, '', 'null', '[]', '{', '7', '{"islands":7}']) expect(readRecords(text)).toEqual(noRecords());
    const raw = JSON.parse(writeRecords(r)) as { islands: unknown[]; heirlooms: unknown; offered: unknown };
    const page = raw.islands[0] as object;
    raw.heirlooms = ['mule', 'mule', 'crown jewels', 4, null];
    raw.offered = ['mule', 'bell', 'purse', 'boots', 'chair', '__proto__'];
    raw.islands = [
      { ...page, value: 'lots' }, { ...page, lease: 'constructor' }, 'an island', null,
      { ...page, clauses: ['dry', 'wet'], trait: 'toString', heirloom: 3, shown: ['farm', 'hall', 'castle'], land: 'mmm', won: { day: -1, how: 'charter' }, rank: 99, people: NaN },
    ];
    const back = readRecords(JSON.stringify(raw));
    expect(back.heirlooms).toEqual(['mule']);
    expect(back.offered).toEqual(['bell', 'purse', 'boots']);
    expect(back.islands).toHaveLength(1);
    expect(back.islands[0]).toMatchObject({ clauses: ['dry'], trait: null, heirloom: null, shown: ['farm'], land: '', built: '', grades: '', won: null, rank: 4, people: 0 });
  });
});

describe('what goes in a lease, in words', () => {
  it.each([
    [inFull(HEIRLOOMS.purse), 'You start with 260 more marks.'],
    [inFull(HEIRLOOMS.survey), 'You start with 4 more hexes of land.'],
    [inFull(HEIRLOOMS.toolbox), 'You start with 14 more tools. Smithies make 10% more.'],
    [inFull(CLAUSES.dry), 'No brewhouses or taverns.'],
    [inFull(HEIRLOOMS.mule), 'Caravans carry 20% more and the road takes 10% less time.'],
  ])('%s', (is, said) => expect(is).toBe(said));

  it('is there for all of it', () => {
    for (const it of [...HEIRLOOM_LIST, ...Object.values(CLAUSES)]) expect(inFull(it), it.id).toMatch(/^[A-Z0-9+−].*\.$/);
    expect(Object.values(LEASES).map((l) => l.text.length).every((n) => n < 170)).toBe(true);
    expect(Object.values(BUILDINGS).filter((b) => b.masterpiece)).toHaveLength(11);
  });
});
