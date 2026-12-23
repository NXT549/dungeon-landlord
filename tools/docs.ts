/**
 * Writes the tables in DESIGN.md from src/data, between its marker comments: `npm run docs`.
 * A unit test fails when they're out of date, so the blueprint can't quietly stop being true.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  B, BUILDING_LIST, BUILDINGS, CHARTERS, EVENT_LIST, GOALS, GOODS, GOOD_LIST, GUILDS, LEASE_LIST, LENDER_LIST, SEASONS, TERRAINS, TOWN_LIST,
  type Bundle, type BuildingDef, type BySeason, type GoodId,
} from '../src/data';
import { lower, num, percent } from '../src/sim';

type Cell = string | number;
const row = (cells: Cell[]): string => `| ${cells.join(' | ')} |`;
const table = (head: string[], rows: Cell[][]): string => [row(head), `|${'---|'.repeat(head.length)}`, ...rows.map(row)].join('\n');

const goods = (b: Bundle = {}): string => Object.entries(b).map(([g, n]) => `${num(n)} ${lower(GOODS[g as GoodId].name)}`).join(', ');
const seasons = (s: BySeason): string => (s.every((n) => n === s[0]) ? (s[0] === 1 ? '' : String(s[0])) : s.join(', '));
const rank = (r: number): string => (r === 0 ? '' : CHARTERS[r]!.name.replace(' charter', ''));
const list = (names: string[]): string => names.map(lower).join(', ');

/** What a building is for, in as few words as will do. */
function does(b: BuildingDef): string {
  const parts = (b.recipes ?? []).map((r) => {
    const by = r.season ? ` (${seasons(r.season)})` : '';
    return `${r.uses ? `${goods(r.uses)} to ` : ''}${goods(r.makes)} per ${r.hours} h${by}`;
  });
  if (b.beds) parts.push(`${b.beds} beds, comfort ${b.comfort}`);
  if (b.store) parts.push(`stores ${b.store} of each`);
  if (b.id === 'well') parts.push(`comfort +${B.WELL} within ${b.reach}, less illness`);
  if (b.id === 'tavern') parts.push(`serves ale within ${b.reach}`);
  if (b.id === 'chapel') parts.push(`mood +${B.MOOD.chapel} within ${b.reach}`);
  if (b.id === 'market') parts.push('full-sized market, stalls, visiting caravans');
  if (b.id === 'yard') parts.push(`one caravan of ${B.CARAVAN_LOADS} loads`);
  if (b.id === 'counting') parts.push(`interest ×${B.COUNTING_RATE}, stalls ×${B.COUNTING_STALLS}, the Goldsmiths`);
  if (b.nuisance) parts.push(`comfort −${b.nuisance} next door`);
  return parts.join('; ');
}

export const TABLES: Record<string, () => string> = {
  goods: () =>
    table(
      ['Good', 'Price', 'Flow', 'e', 'Loads', 'Guild', 'Demand by season', 'Supply by season'],
      GOOD_LIST.map((g) => [g.name, g.price, g.flow, g.elasticity, g.loads, GUILDS[g.guild].name.replace(/^The /, ''), seasons(g.demand), seasons(g.supply)]),
    ),
  terrain: () =>
    table(
      ['Terrain', 'Deed', 'Takes'],
      Object.values(TERRAINS).map((t) => {
        const takes = BUILDING_LIST.filter((b) => b.id !== 'hall' && b.terrain.includes(t.id));
        const not = BUILDING_LIST.filter((b) => b.id !== 'hall' && !b.terrain.includes(t.id));
        const says = takes.length === 0 ? 'Nothing' : takes.length < 5 ? `${takes.map((b) => b.name).join(', ')} only` : `Anything but a ${list(not.map((b) => b.name))}`;
        return [t.name, t.deed || 'Not for sale', says];
      }),
    ),
  buildings: () =>
    table(
      ['Building', 'Charter', 'Marks', 'Materials', 'Crew-days', 'Upkeep', 'Hands', 'Does'],
      BUILDING_LIST.map((b) => [b.name, b.id === 'hall' ? 'From the start' : rank(b.rank), b.marks || '', goods(b.goods), b.crew || '', b.upkeep, b.hands || '', does(b)]),
    ),
  neighbours: () =>
    table(
      ['Building', 'Beside', 'Each', 'At most'],
      BUILDING_LIST.flatMap((b) =>
        (b.near ?? []).map((n) => [
          b.name,
          (n.terrain ? TERRAINS[n.terrain].name : n.building ? BUILDINGS[n.building].name : 'Open ground') + (n.free ? `, past the first` : ''),
          `+${percent(n.per)}`,
          `+${percent(n.max)}`,
        ]),
      ),
    ),
  towns: () =>
    table(
      ['Town', 'Days away', 'Size', 'Cheap', 'Dear'],
      TOWN_LIST.map((t) => {
        const some = (test: (n: number) => boolean): string => Object.entries(t.bias).filter(([, n]) => test(n)).map(([g, n]) => `${lower(GOODS[g as GoodId].name)} ${n}`).join(', ');
        return [t.name, t.days, t.size, some((n) => n < 1), some((n) => n > 1)];
      }),
    ),
  policies: () =>
    table(
      ['Policy', 'From', 'To', 'Starts at'],
      [
        ['Wage, a day', B.WAGE.min, B.WAGE.max, B.WAGE.start],
        ['Rent, a settler a day', B.RENT.min, B.RENT.max, B.RENT.start],
        ['Toll on merchants’ sales', percent(B.TOLL.min), percent(B.TOLL.max), percent(B.TOLL.start)],
        ['Tariff on visiting caravans', percent(B.TARIFF.min), percent(B.TARIFF.max), percent(B.TARIFF.start)],
        ['Provisions, against the market price', 'free', 'full', 'full'],
      ],
    ),
  leases: () => table(['Lease', 'Marks', 'Dues', 'Charter fees', 'Trouble, a season'], LEASE_LIST.map((l) => [l.name, l.marks, `×${l.dues}`, `×${l.fees}`, percent(l.trouble)])),
  lenders: () =>
    table(
      ['Lender', 'Up to', 'A season', 'Term', 'Needs'],
      LENDER_LIST.map((l) => [l.name, num(l.upTo), percent(l.rate), `${l.term} seasons`, [rank(l.rank), l.needs ? BUILDINGS[l.needs].name : ''].filter(Boolean).join(', ')]),
    ),
  charters: () =>
    table(['Charter', 'Settlers', 'Standing', 'Fee', 'Gives'], CHARTERS.map((c) => [c.name, c.settlers || '', c.standing || '', c.fee ? num(c.fee) : '', c.gives.join('. ')])),
  events: () =>
    table(
      ['Event', 'Weight', 'When', 'Days', 'Does'],
      EVENT_LIST.filter((e) => e.weight > 0).map((e) => {
        const when = e.seasons.length === 4 ? 'any season' : e.seasons.map((s) => lower(SEASONS[s])).join(', ');
        const what = e.id === 'fire' ? 'One building, never the Hall, is shut until it’s mended' : e.text.replace('{town}', 'One town');
        return [e.name, e.weight, when + (e.year > 1 ? `, from year ${e.year}` : ''), e.days || '', [what, ...(e.choices ?? []).map((c) => `**${c.label}:** ${c.text}`)].join(' ')];
      }),
    ),
  goals: () => table(['Goal', 'Pays'], GOALS.map((g) => [g.title, g.reward || ''])),
};

const MARKED = /(<!-- table:(\w+) -->\n)(?:(?!<!--)[\s\S])*(<!-- \/table -->)/g;

/** The same text, with every marked table written out afresh. */
export function fill(text: string): string {
  return text.replace(MARKED, (_, open: string, name: string, close: string) => {
    const make = TABLES[name];
    if (!make) throw new Error(`There's no table called ${name}.`);
    return `${open}${make()}\n${close}`;
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const file = new URL('../DESIGN.md', import.meta.url);
  const was = readFileSync(file, 'utf8');
  const now = fill(was);
  if (now !== was) writeFileSync(file, now);
  console.log(now === was ? 'DESIGN.md was up to date already.' : 'Wrote the tables in DESIGN.md.');
}
