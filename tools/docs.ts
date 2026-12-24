/**
 * Writes the tables in DESIGN.md from src/data, between its marker comments: `npm run docs`.
 * A unit test fails when they're out of date, so the blueprint can't quietly stop being true.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  B, BUILDING_LIST, BUILDINGS, CALLER_LIST, CHARTERS, CLAUSE_LIST, EVENT_LIST, GOALS, GOODS, GOOD_LIST, GREAT, GUILDS, HEIRLOOM_LIST, LEASE_LIST, LENDER_LIST,
  LIBERTY_LIST, OFFICERS, OFFICER_LIST, PATRON_LIST, PATRONS, RESOLVE_LIST, SEASONS, TERRAINS, TOWN_LIST, TRADES, TRAIT_LIST, VALUERS,
  type Bundle, type BuildingDef, type BySeason, type CallerDef, type Condition, type GoodId,
} from '../src/data';
import { inFull, inWords, listed, lower, num, percent, plural, sentence, upper } from '../src/sim';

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
  if (b.effects) parts.push(inWords(b.effects).join('; ') + (b.stages ? ', once all three stages are done' : ', while it’s staffed'));
  if (b.id === 'counting') parts.push('the Goldsmiths');
  if (b.nuisance) parts.push(`comfort −${b.nuisance} next door`);
  return parts.join('; ');
}

/** What has to be true of a colony before somebody will bother to come. */
function once(c: Condition): string {
  if ('settlers' in c) return `${c.settlers} settlers`;
  if ('built' in c) return `a ${lower(BUILDINGS[c.built].name)}`;
  if ('stock' in c) return `${c.n} ${lower(GOODS[c.stock].name)}`;
  if ('rank' in c) return `a ${rank(c.rank).toLowerCase()} charter`;
  if ('season' in c) return `${c.season} seasons`;
  if ('officer' in c) return `a ${lower(OFFICERS[c.officer].post)}`;
  if ('not' in c) return `without ${once(c.not)}`;
  if ('count' in c) return { deeds: `${plural(c.n, 'deed')} bought`, stalls: 'a stall let', offers: `${c.n} letters` }[c.count] ?? c.count;
  throw new Error(`Nobody has said how to say ${JSON.stringify(c)}.`);
}

/** When somebody comes. */
function comes({ weight, when = [], seasons: only, once: single, urgent }: CallerDef): string {
  if (weight === 0) return urgent ? 'with the news, and stops the clock' : 'when there’s a reason';
  return [listed(when.map(once)), only && listed(only.map((s) => lower(SEASONS[s])), 'or'), single && 'once'].filter(Boolean).join('; ');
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
  leases: () =>
    table(['Lease', 'Marks', 'Dues', 'Charter fees', 'Trouble, a season', 'And'], LEASE_LIST.map((l) => [l.name, l.marks, `×${l.dues}`, `×${l.fees}`, percent(l.trouble), sentence(l.effects)])),
  traits: () => table(['Known for', 'Which means'], TRAIT_LIST.map((t) => [t.name, sentence(t.effects)])),
  heirlooms: () => table(['Heirloom', 'Brings'], HEIRLOOM_LIST.map((h) => [h.name, inFull(h)])),
  clauses: () => table(['Clause', 'Means', 'Valued at'], CLAUSE_LIST.map((c) => [c.name, inFull(c), `${percent(c.worth)} more`])),
  valuers: () => table(['From', 'The valuer calls it'], VALUERS.map(([from, words]) => [from, words])),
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
        const does = [inWords(e.effects).join(', ')].filter(Boolean).map((x) => ` (${x})`);
        return [e.name, e.weight, when + (e.year > 1 ? `, from year ${e.year}` : ''), e.days || '', what + does.join('')];
      }),
    ),
  goals: () => table(['Goal', 'Pays'], GOALS.map((g) => [g.title, g.reward || ''])),
  liberties: () => table(['Liberty', 'With a', 'Does'], LIBERTY_LIST.map((l) => [l.name, rank(l.rank), sentence(l.effects)])),
  officers: () => table(['Who', 'Post', 'Marks a day', 'Does'], OFFICER_LIST.map((o) => [o.name, o.post, o.wage, sentence(o.effects)])),
  patrons: () => table(['Patron', 'Rival', 'For a friend'], PATRON_LIST.map((p) => [p.name, p.rival ? PATRONS[p.rival].name : 'Nobody', sentence(p.boon)])),
  masterpieces: () => table(['Trade', 'What a master of it makes', ''], TRADES.map((t) => [upper(BUILDINGS[t].folk!), BUILDINGS[t].masterpiece!.name, BUILDINGS[t].masterpiece!.text])),
  works: () =>
    table(
      ['Great work', 'To begin it', 'Then', 'And last', 'When it’s done'],
      GREAT.map((id) => {
        const { name, marks, goods: takes, crew, stages, effects } = BUILDINGS[id];
        const says = (x: { marks: number; goods: Bundle; crew: number }): string => `${num(x.marks)} marks, ${goods(x.goods)}, ${plural(x.crew, 'crew-day')}`;
        return [name, says({ marks, goods: takes, crew }), ...stages!.map((x) => `${x.name}: ${says(x)}`), sentence(effects)];
      }),
    ),
  callers: () => table(['Caller', 'Weight', 'Comes', 'Waits', 'Answers'], CALLER_LIST.map((c) => [c.name.replace('{who}', 'A settler'), c.weight || '', comes(c), plural(c.waits, 'day'), c.choices.length])),
  resolutions: () => table(['Resolution', 'Pays', 'Standing'], RESOLVE_LIST.map((r) => [r.title.replace('{n}', r.each ? `${r.base} + ${r.each} a settler` : String(r.base)), r.marks, r.standing])),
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
