import { Fragment, h, type ComponentChildren, type FunctionComponent, type VNode } from 'preact';
import { describe, expect, it, vi } from 'vitest';
import { BUILDINGS, CHARTERS, TERRAINS, TOWNS, type BuildingId, type TerrainId, type TownId } from '../../src/data';
import { caseFor } from '../../src/render/art/Textures';
import { REACH, changed } from '../../src/render/board/Island';
import { Land, viewOf, type View } from '../../src/render/board/Land';
import { centre } from '../../src/render/board/geometry';
import { CharterPicture } from '../../src/render/charters';
import { Vacancy } from '../../src/render/vacancy';
import { NOWHERE, both, moved, roomOf, set, type Box, type Mark } from '../../src/render/press';
import { Print } from '../../src/render/Print';
import { Heading, Lid } from '../../src/render/scenes';
import { SEASONS as INKS } from '../../src/render/seasons';
import { finish } from '../../src/render/spare';
import { Road, TownPicture } from '../../src/render/towns';
import { Plot } from '../../src/ui/pages/Build';
import { play } from '../../tools/sim/bot';
import { game } from './helpers';
import { YEAR, run } from './run';

// People are painted, not printed, and there's nothing to paint on here.
vi.mock('../../src/render/art', () => ({ portraitUrl: () => '', usePortrait: () => '', sitFor: () => Promise.resolve() }));

const SEASONS = INKS.map((_, i) => i);
const marksOf = (art: ComponentChildren, season = 1, stamping = false): Mark[] => {
  const marks: Mark[] = [];
  finish(set(art, caseFor(season), marks, stamping));
  return marks;
};
const extent = (marks: Mark[]): Box => marks.reduce((box, m) => both(box, m.box), NOWHERE);
const inside = (a: Box, b: Box): boolean => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3];

type Pictured = Parameters<typeof Print>[0];
/** Whatever goes to be printed when something's drawn. */
function printsIn(node: ComponentChildren): Pictured[] {
  if (Array.isArray(node)) return (node as ComponentChildren[]).flatMap(printsIn);
  if (typeof node !== 'object' || node === null) return [];
  const { type, props } = node as VNode<{ children?: ComponentChildren }>;
  if ((type as unknown) === Print) return [props as Pictured];
  if (typeof type !== 'function' || (type as unknown) === Fragment) return printsIn(props.children);
  const Type = type as unknown as { new (p: object): { render: () => ComponentChildren }; (p: object): ComponentChildren; prototype?: { render?: unknown } };
  return printsIn(Type.prototype?.render ? new Type(props).render() : Type(props));
}

const plots = (Object.keys(BUILDINGS) as BuildingId[]).flatMap((what) =>
  [0, 1, 2, 3].flatMap((level) =>
    (level > 0 ? [0] : [0, 1, 2]).flatMap((stage) =>
      [false, true].flatMap((busy) =>
        [false, true].map((hurt) => {
          const variant = level + stage + 1;
          return h(Plot, { what, on: Object.keys(TERRAINS)[variant] as TerrainId, level, stage, variant, busy, hurt });
        }),
      ),
    ),
  ),
);
const pages = ['build', 'people', 'trade', 'crown', 'accounts'] as const;
const others: ComponentChildren[] = [
  h(Lid as FunctionComponent, {}),
  h(Road as FunctionComponent, {}),
  ...pages.map((page) => h(Heading, { page, looks: '1 2 3 4 5' })),
  ...(Object.keys(TOWNS) as TownId[]).map((id) => h(TownPicture, { id })),
  ...CHARTERS.map((_, rank) => h(CharterPicture, { rank })),
  h(Vacancy, {}),
];

describe('the press', () => {
  it('can print every picture there is, in every season', () => {
    const refused = new Set<string>();
    const all = [...others, ...plots].flatMap(printsIn);
    expect(all.length).toBeGreaterThan(plots.length + others.length - 1);
    for (const season of SEASONS)
      for (const { name, children } of all)
        try {
          marksOf(children, season);
        } catch (e) {
          refused.add(`${name}: ${(e as Error).message}`);
        }
    expect([...refused]).toEqual([]);
  });

  it('leaves room round a plot for whatever’s on it', () => {
    for (const { name, viewBox, over = 0, children } of plots.flatMap(printsIn)) {
      const [x, y, w, tall] = viewBox.split(' ').map(Number) as [number, number, number, number];
      const box = extent(marksOf(children));
      expect(inside(box, [x - over, y - over, x + w + over, y + tall + over]), `${name} goes as far as ${box.map(Math.round).join()}`).toBe(true);
    }
  });

  it('never says a line takes up less room than it does', () => {
    expect(roomOf('M1 2h3v-4z')).toEqual([1, -2, 4, 2]);
    expect(roomOf('m1 1 2 2-5-6')).toEqual([-2, -3, 3, 3]);
    // Curves stay inside their handles, and a smooth one's first handle is the last one's, turned about.
    expect(roomOf('M0 0C0 10 10 10 10 0')).toEqual([0, 0, 10, 10]);
    expect(roomOf('M0 0C0 10 10 10 10 0S20-10 20 0')).toEqual([0, -10, 20, 10]);
    expect(roomOf('M0 0q5-8 10 0t10 0')).toEqual([0, -8, 20, 8]);
    // Half a circle, on its side, then all but a corner of one.
    expect(inside([0, -5, 10, 0], roomOf('M0 0a5 5 0 0 1 10 0'))).toBe(true);
    expect(inside([-5, -5, 5, 5], roomOf('M5 0a5 5 0 1 1-5-5'))).toBe(true);
    // Radii that don't reach are stretched.
    expect(inside([0, -10, 20, 0], roomOf('M0 0a1 1 0 0 1 20 0'))).toBe(true);
  });
});

describe('the island', () => {
  const board = (view: View): Mark[] => marksOf(h(Land, view), 1, true);
  /**
   * Everything on the board, in pieces no bigger than a hex: a line that goes all over it is one mark, so it's taken from corner to
   * corner. How far along a piece is matters as well, if the line's dashed.
   */
  const parts = (marks: Mark[]): Map<string, Box> => {
    const out = new Map<string, Box>();
    for (const { m, box, shape, words, stamp } of marks) {
      if (!shape || !/M[^M]*M|L[^L]*L[^L]*L[^L]*L[^L]*L[^L]*L/.test(shape.d)) out.set(JSON.stringify([m, box, shape, words, stamp?.name]), box);
      else
        for (const d of shape.d.split(/(?=M)/)) {
          const corners = /^M[-\d. L]+z$/.test(d) ? d.slice(1, -1).split('L').map((p) => p.split(' ').map(Number) as [number, number]) : null;
          if (!corners) out.set(JSON.stringify([m, { ...shape, d }]), moved(m, roomOf(d), shape.width / 2));
          let far = 0;
          corners?.forEach(([x, y], i) => {
            const [u, v] = corners[(i + 1) % corners.length]!;
            const dashes = shape.dash.reduce((sum, n) => sum + n, 0);
            out.set(JSON.stringify([m, { ...shape, d: '' }, x, y, u, v, dashes && (far % dashes).toFixed(1)]), moved(m, both([x, y, x, y], [u, v, u, v]), shape.width / 2));
            far += Math.hypot(u - x, v - y);
          });
        }
    }
    return out;
  };
  const differing = (a: Mark[], b: Mark[]): Box[] => {
    const [x, y] = [parts(a), parts(b)];
    return [...[...x].filter(([key]) => !y.has(key)), ...[...y].filter(([key]) => !x.has(key))].map(([, box]) => box);
  };
  const around = (at: number): Box => moved([1, 0, 0, 1, ...centre(at)], REACH);

  it('prints again over everything that’s changed', () => {
    let was = viewOf(game(3));
    let old = board(was);
    let [looked, most] = [0, 0];
    const missed: string[] = [];
    run(game(3), 3, (sim) => {
      play(sim);
      const is = viewOf(sim);
      if (JSON.stringify(is) === JSON.stringify(was)) return;
      const now = board(is);
      const hexes = changed(was, is);
      const over = hexes.map(around);
      for (const box of differing(old, now)) {
        // It might take more than one of them.
        const corners = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]], [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]] as const;
        if (corners.every(([x, y]) => over.some((o) => x >= o[0] && x <= o[2] && y >= o[1] && y <= o[3]))) continue;
        missed.push(`${box.map(Math.round).join()} when ${hexes.join()} changed`);
      }
      looked++;
      most = Math.max(most, hexes.length);
      [was, old] = [is, now];
    });
    expect(missed.slice(0, 5)).toEqual([]);
    expect(looked).toBeGreaterThan(YEAR / 4);
    expect(most).toBeGreaterThan(1);
  });
});
