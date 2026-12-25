/** Paper, thrown over everything on a big day. It falls by itself, and it's all gone before anybody's asked to sweep it up. */
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { setUi, ui } from '../app/store';
import { B } from '../data';
import { C } from '../render/art/palette';
import { noise } from '../render/art/strokes';
import { viewOf } from '../render/board/Land';
import { itemsOf } from '../render/board/news';
import { still } from '../render/still';
import type { Sim } from '../sim';

/** How long it takes to come down, and how long the party goes on for, in days. */
const FALL_MS = 4600;
const PARTY = 2;

/** Three cheers: paper now, and a party on the island for a day or two. */
export function cheer(): void {
  setUi({ cheer: performance.now() + FALL_MS, party: (game.sim?.s.tick ?? 0) + PARTY * B.HOURS });
}

/** Where the party is, while there is one. */
export const partyAt = (sim: Sim): number | undefined =>
  sim.s.tick < ui.party ? itemsOf(viewOf(sim, true).news).find((n) => n.scene === 'party')?.at : undefined;

const COLOURS = [C.red, C.yellow, C.teal, C.paper, C.lilac, C.pink, C.orange];
const rand = noise(41);
const PIECES = Array.from({ length: 46 }, (_, i) => ({
  '--x': `${((i + rand()) / 46) * 100}vw`,
  '--far': `${Math.round(rand() * 180 - 90)}px`,
  '--turn': `${Math.round(300 + rand() * 900) * (rand() < 0.5 ? -1 : 1)}deg`,
  '--late': `${(rand() * 1.3).toFixed(2)}s`,
  '--fall': `${(2.2 + rand() * 1.1).toFixed(2)}s`,
  width: `${Math.round(7 + rand() * 6)}px`,
  height: `${Math.round(9 + rand() * 9)}px`,
  background: COLOURS[i % COLOURS.length]!,
}));

const Paper = still<{ until: number }>(() => (
  <div class="paper" aria-hidden="true">
    {PIECES.map((style, i) => (
      <i key={i} style={style} />
    ))}
  </div>
));

export const Cheer = () => (ui.cheer > performance.now() && !reducedMotion(game.settings) ? <Paper key={ui.cheer} until={ui.cheer} /> : null);
