/**
 * What comes of an answer. One function says what it would be and does it, so what's written on a button can't be anything
 * but what happens when it's pressed.
 */
import { B, EVENTS, GOODS, OFFICERS, PATRONS, type EventId, type Outcome, type PatronId, type Price } from '../data';
import { clamp, dayOf, entries, hours, pay, put, refresh, space, take } from './core';
import { court, standing } from './crown';
import { begin } from './events';
import { inWords } from './force';
import { change, listed, lower, num, plural, the } from './format';
import { NEXT } from './hex';
import { freeSeats, seat } from './household';
import { netWorth } from './ledger';
import { join } from './people';
import { pick, rnd } from './rng';
import type { Sim, Upshot } from './types';

/** How much bigger the colony is than one of ten people. */
export const scale = (sim: Sim): number => (B.SCALE.start + sim.s.settlers.length) / B.SCALE.per;

/** What so many marks in a colony of ten come to in this one, to the nearest five. */
export function marksFor(sim: Sim, n: number): number {
  const by = Math.max(scale(sim), netWorth(sim) / B.SCALE.worth);
  return Math.sign(n) * Math.max(5, Math.round((Math.abs(n) * by) / 5) * 5);
}
/** The same for goods and for people. */
const manyFor = (sim: Sim, n: number): number => Math.sign(n) * Math.max(1, Math.round(Math.abs(n) * scale(sim)));

/** What an answer costs here. */
export const priceFor = (sim: Sim, pays: Partial<Price> = {}): Price => ({
  marks: pays.marks ? marksFor(sim, pays.marks) : 0,
  goods: Object.fromEntries(entries(pays.goods ?? {}).map(([g, n]) => [g, manyFor(sim, n)])),
});

/** What a share of everything comes to. The King rounds it, to keep it simple. */
export const levy = (sim: Sim, share: number): number => Math.max(0, Math.round((netWorth(sim) * share) / 5) * 5);

/** Ground just outside the lease that isn't water. */
const beyond = (sim: Sim): number[] => {
  const { land } = sim.s;
  return land.flatMap((tile, at) => (!tile.own && tile.t !== 'water' && NEXT[at]!.some((n) => land[n]!.own) ? [at] : []));
};

/** How long something that starts goes on: its own time, or until whatever was asking is over. */
const ends = (sim: Sim, id: EventId, asked: string): number =>
  sim.s.events.find((h) => h.id === asked && h.id !== id)?.until ?? sim.s.tick + hours(EVENTS[id].days);

/**
 * Everything in an outcome, at once: what each part of it comes to here, in words. It only happens if `real`. Losses take what
 * there is and no more, and gains stop when there's no room. `asked` is whoever wanted to know.
 */
export function befall(sim: Sim, o: Outcome, asked: string, real: boolean): Upshot[] {
  const { s } = sim;
  const said: Upshot[] = [];
  const say = (text: string, good: boolean | null): void => void said.push({ text, tone: good === null ? 'mixed' : good ? 'good' : 'bad' });

  if (o.marks) {
    const n = marksFor(sim, o.marks);
    const got = n > 0 ? n : -Math.min(-n, Math.max(0, Math.floor(s.coin)));
    if (real) pay(sim, 'callers', got);
    if (got) say(`${change(got)} marks`, got > 0);
  }
  if (o.levy) {
    const n = levy(sim, o.levy);
    if (real) pay(sim, 'dues', -n);
    if (n) say(`${change(-n)} marks`, false);
  }
  const [came, went]: string[][] = [[], []];
  for (const [g, each] of entries(o.goods ?? {})) {
    const n = manyFor(sim, each);
    const got = Math.floor(n > 0 ? Math.min(n, space(sim, g)) : Math.min(-n, s.stock[g]));
    if (real && n > 0) put(sim, g, got);
    if (real && n < 0) take(sim, g, got);
    if (got > 0) (n > 0 ? came! : went!).push(`${num(got)} ${lower(GOODS[g].name)}`);
  }
  if (came!.length) say(`+${listed(came!)}`, true);
  if (went!.length) say(`−${listed(went!)}`, false);
  if (o.standing) {
    if (real) standing(sim, o.standing);
    say(`${change(o.standing)} standing`, o.standing > 0);
  }
  for (const [id, n] of Object.entries(o.favour ?? {}) as [PatronId, number][]) {
    if (real) court(sim, id, n);
    say(`${change(n)} favour with ${the(PATRONS[id].name)}`, n > 0);
  }
  if (o.mood) {
    if (real) {
      for (const p of s.settlers) p.mood = clamp(p.mood + o.mood, 0, 100);
      talk(sim, o.mood);
    }
    say(`${change(o.mood)} mood`, o.mood > 0);
  }
  if (o.settlers) {
    if (real) join(sim, o.settlers, dayOf(s.tick));
    say(`+${plural(o.settlers, 'settler')}`, true);
  }
  if (o.ill) {
    const well = s.settlers.filter((p) => p.sick === 0);
    const n = Math.min(well.length, manyFor(sim, o.ill));
    if (real) for (let i = 0; i < n; i++) well.splice(Math.floor(rnd(s, 'callers') * well.length), 1)[0]!.sick = B.SICK_DAYS;
    if (n) say(`${plural(n, 'person', 'people')} taken ill`, false);
  }
  if (o.land) {
    const n = Math.min(o.land, beyond(sim).length);
    if (real) {
      for (let i = 0; i < n; i++) s.land[pick(s, 'callers', beyond(sim))]!.own = true;
      refresh(sim);
    }
    if (n) say(`+${plural(n, 'hex', 'hexes')} in your lease`, true);
  }
  if (o.hires && freeSeats(sim) > 0) {
    if (real) seat(sim, o.hires);
    say(`${OFFICERS[o.hires].name} joins you as ${lower(OFFICERS[o.hires].post)}`, true);
  }
  if (o.starts) {
    const { name, tone, effects } = EVENTS[o.starts];
    const until = ends(sim, o.starts, asked);
    if (real) begin(sim, o.starts, until);
    const words = inWords(effects);
    say(`${name} for ${plural(Math.ceil((until - s.tick) / B.HOURS), 'day')}${words.length ? `: ${listed(words)}` : ''}`, tone === 'mixed' ? null : tone === 'good');
  }
  if (o.later) {
    if (real) s.later.push({ who: o.later.who, at: s.tick + hours(o.later.days) });
    say('There’ll be more to say about it later', null);
  }
  return said;
}

/** People have something to talk about, on top of whatever they were talking about already. */
function talk(sim: Sim, by: number): void {
  const already = sim.s.events.find((h) => h.id === 'talk');
  const until = sim.s.tick + hours(EVENTS.talk.days);
  if (!already) return void sim.s.events.push({ id: 'talk', until, by });
  already.by = clamp((already.by ?? 1) + by, -B.TALK, B.TALK);
  already.until = until;
}
