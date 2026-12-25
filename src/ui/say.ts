/** Figures and phrases for the interface. The rules bring their own words; these are for everything round them. */
import { B, BUILDINGS, CHARTERS, EVENTS, GOODS, RESOLVES, SEASONS, TERRAINS, TOWNS, type BuildingId, type Bundle, type Condition, type TownId } from '../data';
import {
  an, comfort, crewOf, dateOf, daysLeft, deedPrice, doingOf, entries, forecast, hours, inWords, listed, living, lower, num, plural, progress, seasonOf, sentence, siting, snag, stageOf, steps, strides, wanted, wanting, yearOf,
  type Building, type Happening, type Line, type Resolve, type Sim, type Snag,
} from '../sim';
import { goingOnAt } from '../render/board/Land';

/** Whole marks, rounded the way a treasurer would. */
export const whole = (n: number): string => num(Math.floor(n + 1e-6)).replace('-', '−');
/** One decimal place, and none if it doesn't need it. */
export const tenth = (n: number): string => num(Math.round(n * 10) / 10).replace('-', '−');
/** A price, to the penny. */
export const cents = (n: number): string => n.toFixed(2);
/** A price where there's a list of them, so that they line up. */
export const dime = (n: number): string => n.toFixed(1);
/** "1 mark", "2.4 marks". */
export const marks = (n: number): string => `${tenth(n)} ${tenth(n) === '1' ? 'mark' : 'marks'}`;
/** With its sign, and a proper minus. */
export const signed = (n: number, round = Math.round): string => {
  const v = round(n);
  return v > 0 ? `+${num(v)}` : v < 0 ? `−${num(-v)}` : '0';
};

/** The working for a share of something, in parts of a hundred. */
export const hundredths = (lines: readonly Line[]): Line[] =>
  lines.map((l) => ({ ...l, ...(l.base === undefined ? {} : { base: l.base * 100 }), ...(l.add === undefined ? {} : { add: l.add * 100 }) }));

/** "6 timber and 2 tools". */
export function bundle(b: Bundle, of: (n: number) => string = num): string {
  return listed(entries(b).map(([g, n]) => `${of(n)} ${lower(GOODS[g].name)}`)) || 'nothing';
}

export const dateText = (tick: number): string => `${SEASONS[seasonOf(tick)]} ${dateOf(tick)}, year ${yearOf(tick)}`;
/** "the autumn of year 6", for the season that began so many after the first. */
export const seasonText = (n: number): string => `the ${lower(SEASONS[seasonOf(hours(n * B.DAYS))])} of year ${yearOf(hours(n * B.DAYS))}`;
export const clockText = (tick: number): string => `${String(tick % 24).padStart(2, '0')}:00`;

/** How a resolution is coming on. */
export function soFar(sim: Sim, r: Resolve): string {
  if (RESOLVES[r.id].look === 'deaths') return 'So far, so good';
  const [has, needs] = strides(sim, r);
  return `${num(Math.floor(Math.min(has, needs)))} so far`;
}

/** The same for whatever your steward's suggesting. For a charter it's whatever's furthest behind. */
export function headway(sim: Sim, c: Condition): string {
  if ('rank' in c) {
    const short = wanting(sim, c.rank);
    if (!short) return '';
    return short.id === 'great' ? `You need ${short.has > 0 ? 'to finish your great work' : 'a great work'}` : `You need ${num(Math.ceil(short.needs - short.has))} more ${short.id}`;
  }
  if ('built' in c && sim.s.buildings.filter((b) => b.what === c.built).length >= (c.n ?? 1)) return 'It’s on its way';
  const [has, needs] = progress(sim, c);
  return needs > 1 && has >= 1 ? `${num(Math.floor(Math.min(has, needs)))} so far` : '';
}

/** What people say about their wages when a charter comes, if they've anything to say. */
export function raise(rank: number): string | null {
  const more = CHARTERS[rank]!.wage - CHARTERS[rank - 1]!.wage;
  return more > 0 ? inWords([{ stat: 'wages', add: more }])[0]! : null;
}

/** "a cottage", "an iron mine". */
export const a = (what: BuildingId): string => an(lower(BUILDINGS[what].name));

// ---------------------------------------------------------------------------------------------
// Workplaces
// ---------------------------------------------------------------------------------------------

/** What it would do for somewhere to be improved. */
export function better(what: BuildingId): string {
  const { recipes, store } = BUILDINGS[what];
  if (recipes) return `${Math.round(B.IMPROVE * 100)}% more an hour, and room for one more hand. It stays open meanwhile.`;
  return store ? `Room for ${B.IMPROVE_STORE} more of everything.` : `Room for ${B.CARAVAN_IMPROVE} more loads on the carts.`;
}

/** What's stopping somewhere, in a few words. */
function snagText(k: Snag, b: Building): string {
  switch (k.k) {
    case 'site': return 'Being built';
    case 'hurt': return b.todo > 0 ? 'Being mended' : 'Shut by fire';
    case 'nobody': return b.want === 0 ? 'Closed' : 'Nobody works here';
    case 'sick': return 'Everyone’s ill';
    case 'without': return `Short of ${lower(GOODS[k.good].name)}`;
    case 'full': return `No room for ${lower(GOODS[k.good].name)}`;
  }
}

/** How a building is getting on, in one phrase, and whether that's all right. It's dull if it could go without saying. */
export function status(sim: Sim, b: Building): { text: string; ok: boolean; dull?: boolean } {
  const k = snag(sim, b);
  if (k) return { text: snagText(k, b), ok: k.k === 'site' || (k.k === 'nobody' && b.want === 0) };
  const def = BUILDINGS[b.what];
  if (b.todo > 0) return { text: def.stages ? 'Going up' : 'Being improved', ok: true };
  if (def.stages) return { text: stageOf(b) ? 'Waiting for the next stage' : 'Finished', ok: true };
  if (def.beds) return { text: `${living(sim, b.id).length} of ${def.beds} beds taken`, ok: true };
  const [crew, want] = [crewOf(sim, b.id).length, wanted(b)];
  if (def.hands) return { text: `Working, ${crew} of ${plural(want, 'hand')}`, ok: true, dull: crew === want };
  return { text: 'Open', ok: true };
}

// ---------------------------------------------------------------------------------------------
// Whatever's going on
// ---------------------------------------------------------------------------------------------

/** An event's text with the names filled in. */
export const eventText = (text: string, e: { town?: TownId | undefined; what?: BuildingId | undefined }): string =>
  text.replace('{town}', e.town ? TOWNS[e.town].name : 'A town').replace('{building}', e.what ? lower(BUILDINGS[e.what].name) : 'kitchen');

/** "for 5 more days". */
export const forMore = (sim: Sim, h: Happening): string => `for ${plural(daysLeft(sim, h.until), 'more day')}`;

/** What something is and what it's doing. The kingdom's news has its figures in it already, and whatever comes of a caller hasn't. */
export function about(h: Happening): string {
  const def = EVENTS[h.id];
  const text = eventText(def.text, h);
  return def.weight > 0 || !def.effects ? text : `${text} ${sentence(doingOf(h))}`;
}

/** One line on a hex: what it is, whose it is, and what's on it. */
export function hexText(sim: Sim, at: number): string {
  const tile = sim.s.land[at]!;
  const b = sim.plan.at[at];
  const news = goingOnAt(sim, at).map((h) => `${EVENTS[h.id].name}, ${forMore(sim, h)}.`).join(' ');
  if (b) return `${BUILDINGS[b.what].name}. ${b.what === 'hall' && sim.s.callers.length > 0 ? 'Somebody’s at the door' : status(sim, b).text}. ${news}`.trim();
  if (news) return news;
  const name = TERRAINS[tile.t].name;
  if (tile.t === 'water') return `${name}. Not for sale.`;
  return tile.own ? `${name}. Yours, and empty.` : `${name}. Not in your lease: the deed is ${num(deedPrice(sim, at))} marks.`;
}

// ---------------------------------------------------------------------------------------------
// What a building would be worth somewhere
// ---------------------------------------------------------------------------------------------

export interface Prospect {
  /** Bigger is better. */
  n: number;
  /** The figure on the hex, or nothing if one place is as good as another. */
  show: string;
  /** The same in words. */
  text: string;
  lines: Line[];
}

export function prospect(sim: Sim, what: BuildingId, at: number): Prospect {
  const def = BUILDINGS[what];
  const lines: Line[] = [];
  if (def.recipes) {
    const [good, n] = entries(forecast(sim, what, at, lines))[0]!;
    return { n: siting(sim, what, at) * n, show: tenth(n), text: `Would make ${tenth(n)} ${lower(GOODS[good].name)} a day.`, lines };
  }
  if (def.beds) {
    const n = Math.round(comfort(sim, what, at, lines));
    return { n, show: `${n}`, text: `Would be ${n}% comfortable.`, lines };
  }
  if (def.reach) {
    const near = sim.s.buildings.filter((b) => BUILDINGS[b.what].beds && b.level > 0 && steps(b.at, at) <= def.reach!);
    const n = near.reduce((sum, b) => sum + BUILDINGS[b.what].beds!, 0);
    return { n, show: `${n}`, text: `${plural(n, 'bed')} within reach, in ${plural(near.length, 'home')}.`, lines };
  }
  if (def.store) {
    const saved = sim.s.buildings.reduce((n, b) => (BUILDINGS[b.what].recipes ? n + Math.max(0, Math.min(9, sim.plan.walk[b.at]!) - steps(b.at, at)) : n), 0);
    return { n: saved, show: `${saved}`, text: saved > 0 ? `Would save workplaces ${plural(saved, 'hex', 'hexes')} of carrying.` : 'Room for more, though nobody’s walk gets shorter.', lines };
  }
  return { n: 0, show: '', text: 'As good a place as any.', lines };
}
