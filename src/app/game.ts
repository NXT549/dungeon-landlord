/**
 * The running game: owns the Sim, moves time forward, saves, and hands events to the map, the sound
 * and the panels. Nothing here makes game decisions; it calls step() and dispatch().
 */
import { B } from '../data';
import { dispatch, type Action } from '../sim/actions';
import { attach, newGame } from '../sim/create';
import { catchUp, type AwayReport } from '../sim/offline';
import { exportCode, importCode, pack, unpack } from '../sim/save';
import { step } from '../sim/step';
import type { Result, Sim, SimEvent } from '../sim/types';
import { loadSettings, saveSettings, type Settings } from './settings';
import { KEYS, read, remove, write } from './storage';

const TICK_MS = 1000 / B.TPS;
const AUTOSAVE_MS = 20_000;
const BACKUP_MS = 10 * 60_000;
/** The game moves on and the interface is drawn again this often. The browser animates whatever has to look smoother. */
const BEAT_MS = 100;
/** Half a frame or so: beats are shown with the next frame, so the wait for one is a little short. */
const EARLY_MS = 10;
/** Time away shorter than this is just played through when the tab comes back. */
const AWAY_MIN_S = 60;

class Game {
  sim: Sim | null = null;
  settings: Settings = loadSettings();
  /** The "while you were away" report waiting to be read. */
  away: AwayReport | null = null;
  /** Fraction of a tick since the last step, so a bar can be put exactly where it should be. */
  frac = 0;
  readonly debug = typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1';
  saveFailed = false;

  private acc = 0;
  private last = 0;
  private running = false;
  private lastSave = 0;
  private lastBackup = 0;
  private hiddenAt = 0;
  private listeners = new Set<() => void>();
  private sinks = new Set<(events: SimEvent[]) => void>();

  // -------------------------------------------------------------------------------------------
  // Listeners
  // -------------------------------------------------------------------------------------------

  /** The panels re-render when this fires: a few times a second, and after every action. */
  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** The map, sound and toasts get every SimEvent, in order, once a beat. */
  onEvents(fn: (events: SimEvent[]) => void): () => void {
    this.sinks.add(fn);
    return () => this.sinks.delete(fn);
  }

  notify(): void {
    for (const fn of this.listeners) fn();
  }

  private flush(): void {
    const sim = this.sim;
    if (!sim || sim.out.length === 0) return;
    const events = sim.out;
    sim.out = [];
    for (const fn of this.sinks) fn(events);
  }

  // -------------------------------------------------------------------------------------------
  // Starting and stopping
  // -------------------------------------------------------------------------------------------

  hasSave(): boolean {
    return read(KEYS.save) !== null;
  }

  /** Loads the saved game, catching up on the time away. Throws with a readable message. */
  continueGame(): void {
    const text = read(KEYS.save);
    if (!text) throw new Error('There is no saved game.');
    const loaded = unpack(text);
    this.start(attach(loaded.state));
    const away = loaded.savedAt > 0 ? (Date.now() - loaded.savedAt) / 1000 : 0;
    if (away >= AWAY_MIN_S) this.catchUp(away);
  }

  newGame(): void {
    this.start(newGame(Math.floor(Math.random() * 2 ** 31)));
    this.save();
  }

  private start(sim: Sim): void {
    this.sim = sim;
    this.away = null;
    this.acc = 0;
    this.lastSave = Date.now();
    this.lastBackup = Date.now();
    if (!this.running) {
      this.running = true;
      this.last = performance.now();
      requestAnimationFrame(this.beat);
      document.addEventListener('visibilitychange', this.onVisibility);
      addEventListener('pagehide', this.onLeave);
      addEventListener('beforeunload', this.onLeave);
    }
    this.notify();
  }

  /** Back to the title screen. Saves first. */
  quit(): void {
    this.save();
    this.sim = null;
    this.notify();
  }

  // -------------------------------------------------------------------------------------------
  // Time
  // -------------------------------------------------------------------------------------------

  private beat = (t: number): void => {
    setTimeout(() => requestAnimationFrame(this.beat), BEAT_MS - EARLY_MS);
    const dt = Math.min(500, Math.max(0, t - this.last));
    this.last = t;
    const sim = this.sim;
    if (sim) {
      this.acc += dt;
      const n = Math.floor(this.acc / TICK_MS);
      if (n > 0) {
        step(sim, n);
        this.acc -= n * TICK_MS;
      }
      this.frac = this.acc / TICK_MS;
    }
    this.flush();
    this.notify();
    if (sim && Date.now() - this.lastSave > AUTOSAVE_MS) this.save();
  };

  /** Skips time, as offline progress: the debug panel uses this too. */
  catchUp(seconds: number): AwayReport | null {
    const sim = this.sim;
    if (!sim) return null;
    sim.out = [];
    const report = catchUp(sim, seconds);
    sim.out = [];
    // Only worth a letter if something happened.
    this.away = report.gold > 0 ? report : null;
    this.save();
    this.notify();
    return report;
  }

  private onVisibility = (): void => {
    if (document.visibilityState === 'hidden') {
      this.hiddenAt = Date.now();
      this.save();
      return;
    }
    if (!this.hiddenAt || !this.sim) return;
    const away = (Date.now() - this.hiddenAt) / 1000;
    this.hiddenAt = 0;
    this.last = performance.now();
    if (away >= AWAY_MIN_S) this.catchUp(away);
    else if (away > 0.5) {
      step(this.sim, Math.round(away * B.TPS));
      this.sim.out = [];
      this.notify();
    }
  };

  private onLeave = (): void => {
    this.save();
  };

  // -------------------------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------------------------

  act(a: Action): Result {
    const sim = this.sim;
    if (!sim) return { ok: false, why: 'No game is running.' };
    // A reign can't be got back any other way, so keep a copy of it first.
    if (a.do === 'abdicate') this.backUp();
    const r = dispatch(sim, a);
    this.flush();
    this.notify();
    return r;
  }

  // -------------------------------------------------------------------------------------------
  // Saving
  // -------------------------------------------------------------------------------------------

  save(): boolean {
    const sim = this.sim;
    if (!sim) return false;
    const now = Date.now();
    if (now - this.lastBackup > BACKUP_MS) {
      const previous = read(KEYS.save);
      if (previous) write(KEYS.backup, previous);
      this.lastBackup = now;
    }
    const ok = write(KEYS.save, pack(sim.s, now));
    this.lastSave = now;
    this.saveFailed = !ok;
    return ok;
  }

  /** Puts the current game in the backup slot and leaves it there a while. */
  private backUp(): void {
    if (!this.sim) return;
    write(KEYS.backup, pack(this.sim.s, Date.now()));
    this.lastBackup = Date.now();
  }

  hasBackup(): boolean {
    return read(KEYS.backup) !== null;
  }

  /** Swaps the game with the backup, so doing it twice gets you back. Throws with a readable message. */
  restoreBackup(): void {
    const text = read(KEYS.backup);
    if (!text) throw new Error('There is no backup yet.');
    const loaded = unpack(text);
    const current = this.sim ? pack(this.sim.s, Date.now()) : read(KEYS.save);
    this.start(attach(loaded.state));
    this.save();
    if (current) write(KEYS.backup, current);
  }

  exportSave(): string {
    return this.sim ? exportCode(this.sim.s, Date.now()) : '';
  }

  /** Replaces the current game with a pasted one. Throws with a readable message. */
  importSave(code: string): void {
    const loaded = importCode(code);
    this.backUp();
    this.start(attach(loaded.state));
    this.save();
  }

  /** Deletes everything. The page reloads afterwards, so nothing stale survives. */
  hardReset(): void {
    this.sim = null;
    remove(KEYS.save);
    remove(KEYS.backup);
    removeEventListener('pagehide', this.onLeave);
    removeEventListener('beforeunload', this.onLeave);
    location.reload();
  }

  updateSettings(patch: Partial<Settings>): void {
    this.settings = { ...this.settings, ...patch };
    saveSettings(this.settings);
    this.notify();
  }
}

export const game = new Game();
