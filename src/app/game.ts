/**
 * The running game: owns the Sim, moves time on, saves, and hands events to the board, the sound and the notices.
 * Nothing here makes a game decision. It calls step() and dispatch().
 */
import { B } from '../data';
import { create, dispatch, step, wake, type Action, type NewGame, type Result, type Sim, type SimEvent } from '../sim';
import { exportCode, importCode, pack, recover, unpack, type Recovered } from '../sim/save';
import { anyModal } from './modals';
import { loadSettings, saveSettings, type Settings } from './settings';
import { KEYS, read, remove, write } from './storage';

export type Speed = 0 | 1 | 2 | 3;

const TICK_MS = 1000 / B.TPS;
const AUTOSAVE_MS = 20_000;
const BACKUP_MS = 5 * 60_000;
/** The game moves on and the interface is drawn again this often. The browser animates whatever has to look smoother. */
const BEAT_MS = 100;
/** Half a frame or so: beats are shown with the next frame, so the wait for one is a little short. */
const EARLY_MS = 10;

class Game {
  sim: Sim | null = null;
  settings: Settings = loadSettings();
  /** 0 is paused. New games and loaded ones both start that way, so nobody comes back to a famine. */
  speed: Speed = 0;
  /** What to go back to when the pause is over. */
  gear: Exclude<Speed, 0> = 1;
  /** Fraction of an hour since the last step, for anything that should glide from one to the next. */
  frac = 0;
  saveFailed = false;
  readonly debug = typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1';

  private last = 0;
  private running = false;
  private lastSave = 0;
  private lastBackup = 0;
  private listeners = new Set<() => void>();
  private sinks = new Set<(events: SimEvent[]) => void>();

  // -------------------------------------------------------------------------------------------
  // Listeners
  // -------------------------------------------------------------------------------------------

  /** The interface draws itself again when this fires: ten times a second, and after every action. */
  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** The board, the sound and the notices get every SimEvent, in order, once a beat. */
  onEvents(fn: (events: SimEvent[]) => void): () => void {
    this.sinks.add(fn);
    return () => this.sinks.delete(fn);
  }

  notify(): void {
    for (const fn of this.listeners) fn();
  }

  private flush(): void {
    const { sim } = this;
    if (!sim || sim.out.length === 0) return;
    const events = sim.out;
    sim.out = [];
    for (const fn of this.sinks) fn(events);
  }

  // -------------------------------------------------------------------------------------------
  // Starting and stopping
  // -------------------------------------------------------------------------------------------

  /** The saved game, or the backup if the save won't open, or whatever was wrong with both. */
  saved(): Recovered {
    return recover([read(KEYS.save), read(KEYS.backup)]);
  }

  /** Opens the saved game. Throws with a readable message. Returns one if it had to make do with the backup. */
  continueGame(): string | null {
    const text = read(KEYS.save);
    const { loaded, from, faults } = this.saved();
    // Whatever wouldn't open is put aside rather than written over. Somebody may be able to mend it.
    if (faults.length > 0 && text) write(KEYS.damaged, text);
    if (!loaded) throw new Error(faults[0] ?? 'There’s no saved game.');
    this.start(wake(loaded.state));
    return from > 0 || faults.length > 0 ? 'The last save wouldn’t open, so this is the one from a few minutes before.' : null;
  }

  newGame(terms: NewGame): void {
    this.backUp(read(KEYS.save));
    this.start(create(terms));
    this.save();
  }

  private start(sim: Sim): void {
    this.sim = sim;
    this.speed = 0;
    this.gear = 1;
    this.frac = 0;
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

  /** Back to the lid of the box. Saves first. */
  quit(): void {
    this.save();
    this.sim = null;
    this.notify();
  }

  // -------------------------------------------------------------------------------------------
  // Time
  // -------------------------------------------------------------------------------------------

  setSpeed(speed: Speed): void {
    this.speed = speed;
    if (speed > 0) this.gear = speed as Exclude<Speed, 0>;
    this.notify();
  }

  togglePause(): void {
    this.setSpeed(this.speed === 0 ? this.gear : 0);
  }

  /** A gear up, and from the top one back to the bottom. A clock that's stopped stays stopped. */
  shift(): void {
    this.gear = this.gear === 3 ? 1 : ((this.gear + 1) as 2 | 3);
    this.setSpeed(this.speed === 0 ? 0 : this.gear);
  }

  /** Whether time is passing: not while it's paused, over, or there's a dialog in the way. */
  get moving(): boolean {
    return this.sim !== null && this.speed > 0 && !this.sim.s.over && !anyModal();
  }

  /** Lives through some days all at once. For testing: nothing in the game does this. */
  skip(days: number): void {
    if (this.sim) step(this.sim, days * B.HOURS);
    this.flush();
    this.notify();
  }

  private beat = (t: number): void => {
    setTimeout(() => requestAnimationFrame(this.beat), BEAT_MS - EARLY_MS);
    const dt = Math.min(500, Math.max(0, t - this.last));
    this.last = t;
    const { sim } = this;
    if (sim && this.moving) {
      this.frac += (dt / TICK_MS) * this.speed;
      // One hour at a time: whatever happens in one may pause the game before the next.
      while (this.frac >= 1 && this.moving) {
        this.frac--;
        step(sim);
        this.flush();
      }
      if (!this.moving) this.frac = 0;
    }
    this.flush();
    this.notify();
    if (sim && Date.now() - this.lastSave > AUTOSAVE_MS) this.save();
  };

  /** A hidden tab stands still. Coming back to it, time starts from now. */
  private onVisibility = (): void => {
    if (document.visibilityState === 'hidden') this.save();
    else this.last = performance.now();
  };

  private onLeave = (): void => {
    this.save();
  };

  // -------------------------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------------------------

  act(a: Action): Result {
    const { sim } = this;
    if (!sim) return { ok: false, why: 'No game is running.' };
    const result = dispatch(sim, a);
    this.flush();
    this.notify();
    return result;
  }

  // -------------------------------------------------------------------------------------------
  // Saving
  // -------------------------------------------------------------------------------------------

  save(): boolean {
    const { sim } = this;
    if (!sim) return false;
    const now = Date.now();
    if (now - this.lastBackup > BACKUP_MS) this.backUp(read(KEYS.save));
    const ok = write(KEYS.save, pack(sim.s, now));
    this.lastSave = now;
    this.saveFailed = !ok;
    return ok;
  }

  private backUp(text: string | null): void {
    if (text) write(KEYS.backup, text);
    this.lastBackup = Date.now();
  }

  hasBackup(): boolean {
    return read(KEYS.backup) !== null;
  }

  /** Swaps the game with the backup, so doing it twice gets you back. Throws with a readable message. */
  restoreBackup(): void {
    const text = read(KEYS.backup);
    if (!text) throw new Error('There’s no backup yet. One is kept every five minutes.');
    const loaded = unpack(text);
    const current = this.sim ? pack(this.sim.s, Date.now()) : read(KEYS.save);
    this.start(wake(loaded.state));
    this.save();
    this.backUp(current);
  }

  exportSave(): string {
    return this.sim ? exportCode(this.sim.s, Date.now()) : '';
  }

  /** Replaces the current game with a pasted one. Throws with a readable message. */
  importSave(code: string): void {
    const loaded = importCode(code);
    this.backUp(this.sim ? pack(this.sim.s, Date.now()) : read(KEYS.save));
    this.start(wake(loaded.state));
    this.save();
  }

  /** Deletes everything. The page reloads afterwards, so nothing stale survives. */
  hardReset(): void {
    this.sim = null;
    remove(KEYS.save);
    remove(KEYS.backup);
    remove(KEYS.damaged);
    location.reload();
  }

  updateSettings(patch: Partial<Settings>): void {
    this.settings = { ...this.settings, ...patch };
    saveSettings(this.settings);
    this.notify();
  }
}

export const game = new Game();
