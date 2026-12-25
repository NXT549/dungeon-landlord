/**
 * Whatever's changing the rules at the moment: the news, the rights you've claimed, whoever has a seat at the Hall, patrons
 * who think well of you, what you've built, the island itself, and what came with the lease. Each of them holds a list of
 * effects, and each effect names a stat. A rule that can be changed asks for its stat here, once, and gets the lot, with a line for each.
 */
import {
  B, BUILDINGS, CLAUSES, EVENTS, GOODS, HEIRLOOMS, LEASES, LIBERTIES, OFFICERS, ON_SHOW, PATRON_LIST, TRAITS,
  type BuildingId, type ClauseDef, type Effect, type GoodId, type HeirloomDef, type Stat,
} from '../data';
import { change, listed, lower, num, plural, upper } from './format';
import type { Happening, Line, Sim } from './types';
import { staffed } from './work';

type See = (name: string, e: Effect, by: number) => void;

const look = (name: string, effects: readonly Effect[] | undefined, stat: Stat, see: See, by = 1): void => {
  if (effects) for (const e of effects) if (e.stat === stat) see(name, e, by);
};

/** Shows `see` every effect in force on something. */
function each(sim: Sim, stat: Stat, see: See): void {
  const { s, plan } = sim;
  for (const h of s.events) look(EVENTS[h.id].name, EVENTS[h.id].effects, stat, see, h.by);
  for (const id of s.liberties) look(LIBERTIES[id].name, LIBERTIES[id].effects, stat, see);
  for (const o of s.household) look(OFFICERS[o.id].name, OFFICERS[o.id].effects, stat, see);
  for (const p of PATRON_LIST) if (s.favour[p.id] >= B.FAVOUR.friend) look(p.name, p.boon, stat, see);
  look(LEASES[s.lease].name, LEASES[s.lease].effects, stat, see);
  if (s.trait) look(TRAITS[s.trait].name, TRAITS[s.trait].effects, stat, see);
  for (const id of s.clauses) look(CLAUSES[id].name, CLAUSES[id].effects, stat, see);
  if (s.heirloom) look(HEIRLOOMS[s.heirloom].name, HEIRLOOMS[s.heirloom].effects, stat, see);
  if (s.shown.length > 0) look(s.shown.length === 1 ? 'Something on show in the Hall' : `${s.shown.length} things on show in the Hall`, ON_SHOW, stat, see, s.shown.length);
  // A second tavern hears the same news as the first, so each sort of building counts once.
  let done: BuildingId | null = null;
  for (const b of plan.grants) {
    const { name, effects } = BUILDINGS[b.what];
    // Asking who's in takes longer than asking what it does, so that comes last.
    if (b.what === done || !effects!.some((e) => e.stat === stat) || !staffed(sim, b)) continue;
    look(name, effects, stat, see);
    done = b.what;
  }
}

/** What something that's going on is doing, for however much of it there is. */
export const doingOf = (h: Happening): Effect[] => (EVENTS[h.id].effects ?? []).map((e) => (e.add === undefined ? e : { ...e, add: e.add * (h.by ?? 1) }));

/** What everything in force does to something, multiplied together. */
export function times(sim: Sim, stat: Stat, lines?: Line[]): number {
  let mul = 1;
  each(sim, stat, (text, e) => {
    if (e.mul === undefined) return;
    mul *= e.mul;
    lines?.push({ text, mul: e.mul });
  });
  return mul;
}

/** The same, for effects that add. */
export function plus(sim: Sim, stat: Stat, lines?: Line[]): number {
  let sum = 0;
  each(sim, stat, (text, e, by) => {
    if (e.add === undefined) return;
    sum += e.add * by;
    lines?.push({ text, add: e.add * by });
  });
  return sum;
}

// ---------------------------------------------------------------------------------------------
// In words
// ---------------------------------------------------------------------------------------------

/** What somebody who works in one of these is called, when there are several of them. */
const MANY: Partial<Record<string, string>> = {
  bakery: 'bakeries', fishery: 'fisheries', quarry: 'quarries', smithy: 'smithies', weaver: 'weavers’ lofts', mine: 'mines',
};

/** So much more, or so much less. Anything over double is said as a multiple, because "250% more" takes some working out. */
const rise = (n: number, more = 'more', less = 'less'): string =>
  n >= 2.5 ? `${Math.round(n * 10) / 10} times as ${more === 'more' ? 'much' : 'many'}` : `${Math.round(Math.abs(n - 1) * 100)}% ${n > 1 ? more : less}`;

const SAYS: Record<string, (n: number) => string> = {
  work: (n) => `everybody gets ${rise(n)} done`,
  learning: (n) => (n >= 2 ? `people learn a trade ${n === 2 ? 'twice' : `${n} times`} as fast` : `people learn a trade ${rise(n, 'faster', 'slower')}`),
  trade: (n) => `your market gets through ${rise(n)}`,
  cut: (n) => `your merchants keep ${rise(n)} for themselves`,
  stalls: (n) => `stalls pay ${rise(n)}`,
  fuel: (n) => `homes burn ${rise(n)} firewood`,
  supper: (n) => `a supper takes ${rise(n)} food`,
  illness: (n) => (n >= 2 ? `people fall ill ${n === 2 ? 'twice' : `${n} times`} as often` : `people fall ill ${rise(n, 'more', 'less')} often`),
  arrivals: (n) => `${rise(n)} settlers come`,
  rent: (n) => `rents bring in ${rise(n)}`,
  room: (n) => `stores hold ${rise(n)}`,
  building: (n) => `building costs ${rise(n)} money`,
  crews: (n) => `crews work ${rise(n, 'faster', 'slower')}`,
  upkeep: (n) => `upkeep is ${rise(n)}`,
  road: (n) => `the road takes ${rise(n, 'longer', 'less time')}`,
  loads: (n) => `caravans carry ${rise(n)}`,
  duty: (n) => `towns charge your caravans ${rise(n)} duty`,
  robbery: (n) => (n === 0 ? 'your caravans are never robbed' : `caravans are robbed ${rise(n)} often`),
  visits: (n) => `other towns’ caravans call ${rise(n)} often`,
  dues: (n) => `Crown dues are ${rise(n)}`,
  rewards: (n) => `contracts pay ${rise(n)}`,
  standing: (n) => `contracts bring ${rise(n)} standing`,
  interest: (n) => `interest is ${rise(n)}`,
};

const ADDS: Record<string, (n: number) => string> = {
  mood: (n) => `${change(n)} mood`,
  wages: (n) => `people expect ${Math.abs(n) === 0.5 ? 'half a mark' : plural(Math.abs(n), 'mark')} a day ${n > 0 ? 'more' : 'less'}`,
  robbery: (n) => `${Math.round(Math.abs(n) * 100)} ${n > 0 ? 'more' : 'fewer'} caravans in 100 are robbed`,
  omens: (n) => `you hear what’s coming ${n} days sooner`,
  seats: (n) => (n <= -4 ? 'no seats at the Hall' : `${n} more seat${n === 1 ? '' : 's'} at the Hall`),
};

const trades = (ids: string[]): string => listed(ids.map((id) => MANY[id] ?? `${lower(BUILDINGS[id as BuildingId].name)}s`));
/** Whether something about buying or selling puts the price up. */
const dearer = (e: Effect): boolean => e.mul! > 1 === e.stat.startsWith('demand.');

/** What a list of effects comes to, in as few words as will do. Written from the figures, so it can't be wrong about them. */
export function inWords(effects: readonly Effect[] = []): string[] {
  const said: string[] = [];
  const work = effects.filter((e) => e.stat.startsWith('work.'));
  // Trades that gain the same are said together.
  for (const mul of new Set(work.map((e) => e.mul!))) said.push(`${trades(work.filter((e) => e.mul === mul).map((e) => e.stat.slice(5)))} make ${rise(mul)}`);
  for (const { stat, mul, add } of effects) {
    if (stat.includes('.')) continue;
    if (mul !== undefined) said.push(SAYS[stat]!(mul));
    if (add !== undefined) said.push(ADDS[stat]!(add));
  }
  // So are goods whose prices go the same way.
  const prices = effects.filter((e) => /^(demand|supply)\./.test(e.stat));
  for (const up of [true, false]) {
    const some = [...new Set(prices.filter((e) => dearer(e) === up).map((e) => lower(GOODS[e.stat.split('.')[1] as GoodId].name)))];
    if (some.length > 0) said.push(`${listed(some)} ${some.length > 1 || some[0] === 'tools' ? 'are' : 'is'} ${up ? 'dearer' : 'cheaper'}`);
  }
  return said;
}

/** The same as a sentence. */
export const sentence = (effects: readonly Effect[] = []): string => (effects.length ? `${upper(listed(inWords(effects)))}.` : '');

/** Everything in a lease, or on the boat, comes to something: what's there on the first morning, what there can't be, and what it does all along. */
type Clause = Partial<Pick<HeirloomDef, 'brings' | 'effects'> & Pick<ClauseDef, 'bans'>>;
export function inFull({ brings: { marks, goods = {}, standing, land } = {}, bans = [], effects }: Clause): string {
  const more = [
    marks && `${num(marks)} more marks`, standing && `${standing} more standing`, land && `${land} more hexes of land`,
    ...(Object.entries(goods) as [GoodId, number][]).map(([g, n]) => `${n} more ${lower(GOODS[g].name)}`),
  ].filter((x) => typeof x === 'string');
  return [
    more.length > 0 && `You start with ${listed(more)}.`, bans.length > 0 && `No ${listed(bans.map((id) => `${lower(BUILDINGS[id].name)}s`), 'or')}.`, sentence(effects),
  ].filter(Boolean).join(' ');
}
