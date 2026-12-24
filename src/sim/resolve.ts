/** New Year resolutions: three to choose from, one to keep, and a year to do it in. */
import { B, RESOLVES, RESOLVE_LIST, type ResolveDef } from '../data';
import { at, count, pay } from './core';
import { standing } from './crown';
import { num } from './format';
import { met } from './goals';
import { marksFor } from './outcome';
import { mood } from './people';
import { rnd } from './rng';
import type { Resolve, Sim } from './types';

const YEAR = B.DAYS * 4;
/** How many to choose from. */
const DRAFTS = 3;

const tallied = (sim: Sim, def: ResolveDef): number => (def.count ? count(sim, def.count) : def.look === 'deaths' ? count(sim, 'died') : 0);

/** Night: something to aim at, three times over, no two the same. */
export function drafts(sim: Sim): Resolve[] {
  const { s } = sim;
  const list = RESOLVE_LIST.filter((r) => (r.when ?? []).every((c) => met(sim, c)) && s.resolve?.id !== r.id);
  const drawn: Resolve[] = [];
  while (drawn.length < DRAFTS && list.length) {
    const def = list.splice(Math.floor(rnd(s, 'callers') * list.length), 1)[0]!;
    const n = Math.max(def.step, Math.round((def.base + def.each * s.settlers.length) / def.step) * def.step);
    const r: Resolve = { id: def.id, n, from: tallied(sim, def), marks: marksFor(sim, def.marks), standing: def.standing, until: at(s.tick, YEAR, 0) };
    // Nobody's paid for resolving to do what they've done.
    const [has, needs] = strides(sim, r);
    if (def.look === 'deaths' || has < needs) drawn.push(r);
  }
  return drawn;
}

export const titleOf = (r: Pick<Resolve, 'id' | 'n'>): string => RESOLVES[r.id].title.replace('{n}', num(r.n));

/** Says you will. It counts from now. */
export function resolve(sim: Sim, r: Resolve): void {
  sim.s.resolve = { ...r, from: tallied(sim, RESOLVES[r.id]) };
}

/** How far along it is. */
export function strides(sim: Sim, r: Resolve): [number, number] {
  const def = RESOLVES[r.id];
  if (def.count) return [Math.max(0, count(sim, def.count) - r.from), r.n];
  if (def.look === 'mood') return [mood(sim), r.n];
  if (def.look === 'coin') return [Math.max(0, sim.s.coin), r.n];
  return [count(sim, 'died') > r.from ? 0 : 1, 1];
}

/** Every hour: whether you've done it, or have run out of year to do it in. */
export function judge(sim: Sim): void {
  const { s } = sim;
  const r = s.resolve;
  if (!r) return;
  const [has, needs] = strides(sim, r);
  const late = s.tick >= r.until;
  // Not burying anybody takes the whole year. Everything else is done when it's done.
  const open = RESOLVES[r.id].look === 'deaths';
  if (open ? !late && has >= needs : !late && has < needs) return;
  const kept = has >= needs;
  s.resolve = null;
  if (kept) {
    pay(sim, 'rewards', r.marks);
    standing(sim, r.standing);
  }
  sim.out.push({ t: 'resolved', id: r.id, n: r.n, kept, marks: kept ? r.marks : 0, standing: kept ? r.standing : 0 });
}
