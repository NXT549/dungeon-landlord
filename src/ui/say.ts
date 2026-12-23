/** Figures and phrases for the interface. The rules bring their own words; these are for everything round them. */
import { BUILDINGS, GOODS, SEASONS, TERRAINS, type BuildingId, type Bundle } from '../data';
import {
  an, beds, comfort, crewOf, dateOf, deedPrice, entries, forecast, listed, living, lower, num, plural, seasonOf, siting, snag, staffed, steps, wanted, yearOf,
  type Building, type Line, type Sim, type Snag,
} from '../sim';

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

/** "6 timber and 2 tools". */
export function bundle(b: Bundle, of: (n: number) => string = num): string {
  return listed(entries(b).map(([g, n]) => `${of(n)} ${lower(GOODS[g].name)}`)) || 'nothing';
}

export const dateText = (tick: number): string => `${SEASONS[seasonOf(tick)]} ${dateOf(tick)}, year ${yearOf(tick)}`;
export const clockText = (tick: number): string => `${String(tick % 24).padStart(2, '0')}:00`;

/** "a cottage", "an iron mine". */
export const a = (what: BuildingId): string => an(lower(BUILDINGS[what].name));

// ---------------------------------------------------------------------------------------------
// Workplaces
// ---------------------------------------------------------------------------------------------

/** What's stopping somewhere, in a few words. */
export function snagText(k: Snag, b: Building): string {
  switch (k.k) {
    case 'site': return 'Being built';
    case 'hurt': return b.todo > 0 ? 'Being mended' : 'Shut by fire';
    case 'nobody': return b.want === 0 ? 'Closed' : 'Nobody to work here';
    case 'sick': return 'Everyone’s ill';
    case 'without': return `Out of ${lower(GOODS[k.good].name)}`;
    case 'full': return `No room for ${lower(GOODS[k.good].name)}`;
  }
}

/** How a building is getting on, in one phrase. */
export function status(sim: Sim, b: Building): { text: string; ok: boolean } {
  const k = snag(sim, b);
  if (k) return { text: snagText(k, b), ok: k.k === 'site' || (k.k === 'nobody' && b.want === 0) };
  if (b.todo > 0) return { text: 'Being improved', ok: true };
  const def = BUILDINGS[b.what];
  if (def.beds) return { text: `${living(sim, b.id).length} of ${def.beds} beds taken`, ok: true };
  if (def.hands) return { text: `Working, ${crewOf(sim, b.id).length} of ${plural(wanted(b), 'hand')}`, ok: true };
  return { text: 'Open', ok: true };
}

/** One line on a hex: what it is, whose it is, and what's on it. */
export function hexText(sim: Sim, at: number): string {
  const tile = sim.s.land[at]!;
  const b = sim.plan.at[at];
  if (b) return `${BUILDINGS[b.what].name}. ${status(sim, b).text}.`;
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

/** What the figures on the board mean while something's being placed. */
export function legend(what: BuildingId): string {
  const def = BUILDINGS[what];
  if (def.recipes) return 'The figures are what it would make in a day at this time of year, with every place filled.';
  if (def.beds) return 'The figures are how comfortable it would be, out of 100.';
  if (def.reach) return 'The figures are beds within reach of it.';
  if (def.store) return 'The figures are hexes of carrying it would save.';
  return 'It does the same job anywhere.';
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

export const bedsText = (sim: Sim): string => `${num(sim.s.settlers.length)} of ${num(beds(sim))}`;
export const running = (sim: Sim, b: Building): boolean => staffed(sim, b) && snag(sim, b) === null;
