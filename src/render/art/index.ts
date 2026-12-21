/**
 * The sprite registry. Every picture in the game has an id, such as `tenant.goblin` or `fix.spikes.0.1`,
 * and is drawn in code the first time it's asked for.
 *
 * To replace one with real art, drop a PNG named after its id into src/assets/sprites/ (for example
 * `tenant.goblin.png`). Overrides apply to the map and the panels alike.
 */
import { FIXTURES, HEROES, INSPECTOR, ITEMS, LEGEND, ROYAL, TENANTS, ZONES } from '../../data';
import type { CreatureArt, FixtureKind } from '../../data/types';
import { drawCreature } from './creatures';
import { INK, canvas, circle, cutOut, ink, line, poly, rrect } from './draw';
import { drawFixture, drawItem } from './fixtures';
import { drawArch, drawGate, drawLadder, drawLift, drawRock, drawRoom, drawStairs, drawStreet } from './rooms';

export { CUT_PAD, RES } from './draw';
export { CH, CW, FEET } from './creatures';
export { FW, floorOrigin } from './fixtures';
export { FLOOR_H, ROOM_H, ROOM_W, STREET_H } from './rooms';

const files = import.meta.glob('../../assets/sprites/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
/** Sprite id -> URL of a PNG that replaces the drawn version. */
export const OVERRIDES: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.png$/, ''), url]),
);

const CREATURES: Record<string, CreatureArt> = {
  ...Object.fromEntries([...HEROES, LEGEND, INSPECTOR, ROYAL].map((h) => [`hero.${h.id}`, h.art])),
  ...Object.fromEntries(TENANTS.map((t) => [`tenant.${t.id}`, t.art])),
};

const KIND: Record<string, FixtureKind> = Object.fromEntries(FIXTURES.map((f) => [f.id, f.kind]));

/** Ids of the fixture picture for a room in a given state. */
export const fixtureSprite = (fix: string, spent: boolean, level: number): string =>
  `fix.${fix}.${spent ? 1 : 0}.${fix === 'lair' || fix === 'shop' ? Math.min(level, 3) : 1}`;

function effect(id: string): HTMLCanvasElement | null {
  switch (id) {
    case 'fx.coin': {
      const { c, g } = canvas(14, 14);
      circle(g, 7, 7, 5.5);
      ink(g, '#f2c14e', 1.6);
      line(g, [7, 4.5, 7, 9.5], '#b8862a', 1.4);
      return c;
    }
    case 'fx.pile': {
      const { c, g } = canvas(30, 20);
      for (const [x, y] of [[8, 14], [15, 13], [22, 14], [11, 9], [19, 9], [15, 5]] as const) {
        circle(g, x, y, 4.5);
        ink(g, '#f2c14e', 1.4);
      }
      return cutOut(c, 1.2);
    }
    case 'fx.bag': {
      const { c, g } = canvas(22, 22);
      poly(g, [6, 8, 16, 8, 19, 19, 3, 19]);
      ink(g, '#9a7448', 1.6);
      line(g, [7, 8, 11, 4, 15, 8], INK, 1.6);
      return cutOut(c, 1.2);
    }
    case 'fx.ghost': {
      const { c, g } = canvas(30, 34);
      g.beginPath();
      g.moveTo(5, 30);
      g.bezierCurveTo(4, 8, 10, 3, 15, 3);
      g.bezierCurveTo(20, 3, 26, 8, 25, 30);
      g.quadraticCurveTo(22, 26, 20, 30);
      g.quadraticCurveTo(17, 26, 15, 30);
      g.quadraticCurveTo(12, 26, 10, 30);
      g.quadraticCurveTo(8, 26, 5, 30);
      ink(g, '#f4f2ff', 1.6);
      circle(g, 12, 13, 1.6);
      circle(g, 18, 13, 1.6);
      g.fillStyle = INK;
      g.fill();
      return c;
    }
    case 'fx.zzz': {
      const { c, g } = canvas(24, 20);
      g.fillStyle = '#fff4de';
      g.strokeStyle = INK;
      g.lineWidth = 2.4;
      g.font = 'bold 10px sans-serif';
      g.strokeText('z', 2, 18);
      g.fillText('z', 2, 18);
      g.font = 'bold 13px sans-serif';
      g.strokeText('Z', 10, 12);
      g.fillText('Z', 10, 12);
      return c;
    }
    case 'fx.star': {
      const { c, g } = canvas(16, 16);
      const pts: number[] = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 3 : 7;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        pts.push(8 + Math.cos(a) * r, 8 + Math.sin(a) * r);
      }
      poly(g, pts);
      ink(g, '#ffe07a', 1.2);
      return c;
    }
    case 'fx.shadow': {
      const { c, g } = canvas(40, 10);
      g.beginPath();
      g.ellipse(20, 5, 18, 4, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(0,0,0,0.3)';
      g.fill();
      return c;
    }
    case 'fx.mood.0':
    case 'fx.mood.1':
    case 'fx.mood.2': {
      // Happy, so-so and fed up: told apart by the mouth as well as the colour.
      const level = Number(id.slice(-1));
      const { c, g } = canvas(18, 18);
      circle(g, 9, 9, 7.5);
      ink(g, ['#f08a6a', '#f2d06a', '#9ad87a'][level]!, 1.6);
      circle(g, 6.5, 7.5, 1.1);
      circle(g, 11.5, 7.5, 1.1);
      g.fillStyle = INK;
      g.fill();
      g.beginPath();
      if (level === 2) g.arc(9, 10, 3.2, 0.2, Math.PI - 0.2);
      else if (level === 0) g.arc(9, 14.5, 3.2, Math.PI + 0.3, -0.3);
      else {
        g.moveTo(6, 12);
        g.lineTo(12, 12);
      }
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.stroke();
      return c;
    }
    case 'fx.mood.notice': {
      const { c, g } = canvas(20, 20);
      poly(g, [10, 1.5, 18.5, 17.5, 1.5, 17.5]);
      ink(g, '#e0503a', 1.6);
      g.fillStyle = '#fff4de';
      g.fillRect(9, 6.5, 2, 6);
      g.fillRect(9, 14, 2, 2);
      return c;
    }
    case 'fx.bubble': {
      const { c, g } = canvas(12, 12);
      rrect(g, 1, 1, 10, 10, 3);
      ink(g, '#fff4de', 1);
      return c;
    }
    default:
      return null;
  }
}

function draw(id: string): HTMLCanvasElement {
  const creature = CREATURES[id];
  if (creature) return drawCreature(creature);
  const parts = id.split('.');
  switch (parts[0]) {
    case 'fix':
      return drawFixture(parts[1]!, KIND[parts[1]!] ?? 'amenity', parts[2] === '1', Number(parts[3] ?? 1));
    case 'item': {
      const item = ITEMS.find((i) => i.id === parts[1]);
      return item ? drawItem(item.art.shape, item.art.main, item.art.alt) : drawItem('?', '#999', '#666');
    }
    case 'room':
      return drawRoom(ZONES[Number(parts[1])]!, Number(parts[2] ?? 0));
    case 'rock':
      return drawRock(ZONES[Number(parts[1])]!, Number(parts[2] ?? 0));
    case 'lift':
      return drawLift(ZONES[Number(parts[1])]!);
    case 'stairs':
      return drawStairs(ZONES[Number(parts[1])]!, parts[2] === 'l');
    case 'arch':
      return drawArch(ZONES[Number(parts[1])]!);
    case 'ladder':
      return drawLadder();
    case 'street':
      return drawStreet(Number(parts[1] ?? 960));
    case 'gate':
      return drawGate(parts[1] === 'open');
    default:
      return effect(id) ?? drawItem('?', '#c94a4a', '#666');
  }
}

const cache = new Map<string, HTMLCanvasElement>();
const urls = new Map<string, string>();

/** The drawn version of a sprite. */
export function art(id: string): HTMLCanvasElement {
  let c = cache.get(id);
  if (!c) {
    c = draw(id);
    cache.set(id, c);
  }
  return c;
}

/** A URL for an <img>: the override PNG if there is one, otherwise the drawn version. */
export function artUrl(id: string): string {
  const override = OVERRIDES[id];
  if (override) return override;
  let url = urls.get(id);
  if (!url) {
    url = art(id).toDataURL();
    urls.set(id, url);
  }
  return url;
}
