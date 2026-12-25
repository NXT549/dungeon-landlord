/**
 * Rings up money that comes or goes all at once, beside the purse, with coins to follow if it's coming in. What trickles in and out all
 * day isn't for here: that's yesterday's figure, and the Accounts.
 */
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { setUi, ui } from '../app/store';
import { HEADING_IDS, type Book, type Heading, type Sim } from '../sim';

/** Headings that only move when something's happened. If you did it yourself, any of them counts. */
const ONCE: ReadonlySet<Heading> = new Set(['caravans', 'contracts', 'rewards', 'dues', 'losses', 'building', 'land', 'charters', 'callers', 'loans']);
const SHOWN_MS = 2600;

let seen: { sim: Sim; last: number; book: Book } | null = null;
let byHand = false;
let nextId = 1;

/** Where the finger was, for money that came of pressing something. */
let finger: [number, number] | null = null;
/** Finds a hex in the window. The board says how, while there's one on show. */
export const board: { find: ((at: number) => [x: number, y: number] | null) | null } = { find: null };

/** Where the money's coming from, if that's anywhere you can see. */
function source(sim: Sim, on: Heading): [number, number] | null {
  if (byHand) return finger;
  const from = sim.s.buildings.find((b) => b.what === (on === 'caravans' ? 'yard' : 'hall'));
  return (from && board.find?.(from.at)) ?? null;
}

const HOP_MS = 620;

/** A few coins, from somewhere to the purse. */
function send(from: [number, number], n: number): void {
  const purse = document.querySelector('.purse > .coin');
  if (!purse || reducedMotion(game.settings)) return;
  const to = purse.getBoundingClientRect();
  const [x, y] = [to.left + to.width / 2, to.top + to.height / 2];
  const many = Math.max(2, Math.min(7, Math.round(Math.log2(n / 4))));
  for (let i = 0; i < many; i++) {
    const coin = document.createElement('i');
    coin.className = 'coin flying';
    coin.setAttribute('aria-hidden', 'true');
    document.body.append(coin);
    const aside = ((i * 37) % 5) * 11 - 22;
    const [x0, y0] = [from[0] + aside, from[1] + ((i * 23) % 4) * 6];
    const at = (cx: number, cy: number, s: number): string => `translate(${cx - 13}px,${cy - 13}px) scale(${s})`;
    const flight = coin.animate(
      [
        { transform: at(x0, y0, 0.3), opacity: 0 },
        { transform: at(x0 + aside * 0.6, y0 - 46, 1), opacity: 1, offset: 0.3, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: at(x, y, 0.7), opacity: 1 },
      ],
      { duration: HOP_MS, delay: i * 55, fill: 'both', easing: 'ease-out' },
    );
    flight.finished.then(
      () => {
        coin.remove();
        if (i === 0 || i === many - 1) purse.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 190, easing: 'ease-out' });
      },
      () => coin.remove(),
    );
  }
}

/** Looks to see whether anything's come in or gone out since last time. */
export function look(): void {
  const { sim } = game;
  if (!sim) {
    seen = null;
    return;
  }
  const { season, past } = sim.s.ledger;
  const last = past.at(-1)?.n ?? -1;
  const was = seen?.sim === sim ? seen : null;
  // If a season's ended since, some of it's in there.
  const shut = was && was.last !== last ? past.filter((p) => p.n > was.last) : [];
  const now = performance.now();
  const rung = ui.rung.filter((r) => r.until > now);
  for (const h of was ? HEADING_IDS : []) {
    if (!byHand && !ONCE.has(h)) continue;
    const n = shut.reduce((sum, p) => sum + (p.book[h] ?? 0), (season[h] ?? 0) - (was!.book[h] ?? 0));
    if (Math.abs(n) < 0.5) continue;
    const at = rung.findIndex((r) => r.on === h && r.n > 0 === n > 0);
    const [old] = at < 0 ? [] : rung.splice(at, 1);
    rung.push({ id: old?.id ?? nextId++, on: h, n: (old?.n ?? 0) + n, until: now + SHOWN_MS });
    const from = n > 0 && source(sim, h);
    if (from) send(from, n);
  }
  seen = { sim, last, book: { ...season } };
  if (rung.length !== ui.rung.length || rung.some((r, i) => r !== ui.rung[i])) setUi({ rung: rung.slice(-2) });
}

/** Does something somebody asked for, and rings up whatever it came to. */
export function byAsking<T>(run: () => T): T {
  look();
  byHand = true;
  try {
    return run();
  } finally {
    look();
    byHand = false;
  }
}

/** Remembers where things are pressed. A key presses whatever the keyboard's on. */
export function watchFinger(): void {
  addEventListener('pointerdown', (e) => (finger = [e.clientX, e.clientY]), { capture: true });
  // On an iPhone nothing looks pressed, however hard anybody presses it, unless somebody's listening for this.
  document.body.addEventListener('touchstart', () => undefined, { passive: true });
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const r = document.activeElement?.getBoundingClientRect();
      finger = r && r.width < innerWidth / 2 ? [r.left + r.width / 2, r.top + r.height / 2] : null;
    },
    { capture: true },
  );
  game.subscribe(look);
}
