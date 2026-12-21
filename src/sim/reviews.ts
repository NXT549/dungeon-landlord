import { B, heroDef, zoneAt } from '../data';
import { REVIEWS } from '../data/flavour';
import { clamp, count, emit, fill, lerp, newId, now } from './core';
import { mod } from './mods';
import { pick } from './rng';
import type { Hero, Line, Party, Review, Sim } from './types';

export interface Verdict {
  stars: number;
  topic: string;
}

/**
 * What the survivors made of it. Each thing that happened adds or takes away stars, and the biggest
 * one becomes the subject of the review, so the complaint on the board is always the real problem.
 */
export function rate(sim: Sim, p: Party, how: 'out' | 'fled', lines?: Line[]): Verdict {
  const f = p.facts;
  const alive = p.heroes.filter((h) => h.alive);
  const terms: { topic: string; value: number }[] = [];
  const add = (topic: string, label: string, value: number): void => {
    if (value === 0) return;
    terms.push({ topic, value });
    lines?.push({ label, op: '+', value });
  };
  lines?.push({ label: 'An ordinary visit', op: '=', value: 3 });

  // Watching a friend die counts as excitement, whatever your own health bar says.
  const low = Math.min(alive.reduce((n, h) => Math.min(n, h.low), 1), p.lost > 0 ? 0.6 : 1);
  if (low < 0.3) add('scare', 'Nearly died', 1.1);
  else if (low < 0.5) add('scare', 'Properly scared', 0.7);
  else if (low < 0.75) add('scare', 'A bit of a fright', 0.2);
  else if (low < 0.9) add('tame', 'Not very dangerous', -0.9);
  else add('tame', 'No danger at all', -1.6);
  add('scare', 'Showmanship', f.traps * mod(sim, 'spectacle', 0));

  // Treasure hunters and rogues pocket a bit extra. It's all a matter of perspective.
  const greed = alive.reduce((n, h) => n + (heroDef(h.cls).lootBonus ?? 0), 0) / Math.max(1, alive.length);
  const haul = (p.loot * (1 + greed)) / Math.max(1, f.paid);
  if (haul >= 1.5) add('loot', 'Went home rich', 0.9);
  else if (haul >= 0.5) add('loot', 'Went home with something', 0.5);
  else if (p.loot <= 0) add('noloot', 'No treasure', -0.5);

  if (f.kinds.length >= 5) add('variety', 'Plenty of variety', 0.6);
  else if (f.kinds.length === 1) add('samey', 'Every room the same', -0.4);
  else if (f.kinds.length === 0) add('empty', 'Nothing in it', -0.9);
  add('empty', `${f.empties} empty rooms`, -Math.min(0.6, f.empties * 0.14));

  add('friends', `Lost ${p.lost}`, -0.45 * p.lost);
  if (f.dear > 0) add('dear', 'Overpriced shop', -0.5);
  else if (f.bought > 0) add('service', 'Nice little shop', 0.25);
  add('service', 'Amenities', Math.min(0.4, 0.2 * f.amenities));
  add(f.starBonus < 0 ? 'toll' : 'service', f.starBonus < 0 ? 'The toll' : 'Extra touches', f.starBonus);
  if (f.wait > 90) add('queue', 'Long queue', -0.5);
  if (how === 'fled') add('fled', 'Ran for it', -0.7);

  let stars = 3;
  for (const t of terms) stars += t.value;
  stars = clamp(mod(sim, 'stars', stars, lines), 1, 5);

  // Happy people talk about the best bit, unhappy people about the worst.
  const sign = stars >= 3.5 ? 1 : stars < 2.5 ? -1 : 0;
  let topic = 'plain';
  let top = 0.39;
  for (const t of terms) {
    const weight = sign === 0 ? Math.abs(t.value) : t.value * sign;
    if (weight > top) {
      top = weight;
      topic = t.topic;
    }
  }
  return { stars, topic };
}

/**
 * How much of a hero's good word gets passed on, by how close they came to dying. Nobody tells their
 * friends about a nice walk, so a safe dungeon earns almost no fame however many stars it gets.
 */
export function thrill(p: Party, h: Hero, lines?: Line[]): number {
  const low = Math.min(h.low, p.lost > 0 ? 0.6 : 1);
  let value = B.thrill[B.thrill.length - 1]![1];
  let label = 'Never in danger';
  for (const [below, v, text] of B.thrill) {
    if (low < below) {
      value = v;
      label = text;
      break;
    }
  }
  lines?.push({ label, op: 'x', value });
  return value;
}

/** How much a star rating is worth, as a multiple of a hero's normal good word. */
export function starFame(stars: number): number {
  const s = clamp(stars, 1, 5) - 1;
  const i = Math.min(3, Math.floor(s));
  return lerp(B.starFame[i]!, B.starFame[i + 1]!, s - i);
}

const REVIEW_LIMIT = 40;
const firstName = (name: string): string => name.split(' ')[0]!;

export function writeReview(sim: Sim, p: Party, author: Hero, v: Verdict): Review {
  const run = sim.s.run;
  const shown = Math.round(v.stars);
  const suits = (topic: string) => REVIEWS[topic]!.lines.filter((l) => shown >= l.stars[0] && shown <= l.stars[1]);
  let topic = v.topic;
  let options = suits(topic);
  if (options.length === 0) {
    topic = 'plain';
    options = suits('plain');
  }
  // Don't print the same joke twice in a row.
  const recent = new Set(run.reviews.slice(-8).map((r) => r.text));
  const lost = p.facts.fallen[0];
  const text = (line: string): string =>
    fill(line, {
      f: p.facts.scare || 'corridor',
      w: zoneAt(p.floor).name,
      d: lost ? firstName(lost.name) : 'my sandwich',
      c: heroDef(author.cls).name,
    });
  const fresh = options.filter((l) => !recent.has(text(l.text)));
  const pool = fresh.length > 0 ? fresh : options;
  const fallback = shown <= 2 ? 'Two stars. One of them is for the door.' : 'It’s a dungeon. It does what it says on the skull.';
  const line = pool.length > 0 ? text(pick(sim.s, 'text', pool).text) : fallback;
  const review: Review = {
    id: newId(sim),
    tick: now(sim),
    name: author.name,
    cls: author.cls,
    stars: shown,
    text: line,
    topic,
    hint: REVIEWS[topic]!.hint,
    floor: p.floor,
  };
  run.reviews.push(review);
  if (run.reviews.length > REVIEW_LIMIT) run.reviews.shift();
  run.recentStars.push(v.stars);
  if (run.recentStars.length > 20) run.recentStars.shift();
  count(sim, 'reviews');
  if (shown === 5) count(sim, 'fivestar');
  if (shown === 1) count(sim, 'onestar');
  emit(sim, { t: 'review', stars: shown, text: line, name: author.name });
  return review;
}

/** The complaint that comes up most in recent reviews, for the Guild Board. */
export function commonTopic(sim: Sim): { topic: string; n: number; hint: string } | null {
  const tally = new Map<string, number>();
  const recent = sim.s.run.reviews.slice(-12);
  for (const r of recent) tally.set(r.topic, (tally.get(r.topic) ?? 0) + 1);
  let best: { topic: string; n: number; hint: string } | null = null;
  for (const [topic, n] of tally) if (topic !== 'plain' && n >= 3 && (!best || n > best.n)) best = { topic, n, hint: REVIEWS[topic]!.hint };
  return best;
}
