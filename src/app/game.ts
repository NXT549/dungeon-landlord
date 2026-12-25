/**
 * The running game: owns the Sim, moves time on, saves, and hands events to the board, the sound and the notices.
 * Nothing here makes a game decision. It calls step() and dispatch().
 */
import { B } from '../data';
import {
  alerts, create, deedOf, dispatch, keep, readRecords, record, step, strike, wake, writeRecords,
  type Action, type Alert, type NewGame, type Records, type Result, type Sim, type SimEvent,
} from '../sim';
import type { HeirloomId } from '../data';
import { exportCode, importCode, pack, recover, unpack, wrong, type Recovered } from '../sim/save';
import { anyModal } from './modals';
import { loadSettings, saveSettings, type Settings } from './settings';
import { KEYS, read, remove, write } from './storage';

export type Speed = 0 | 1 | 2 | 3;

const TICK_MS = 1000 / B.TPS;
const AUTOSAVE_MS = 20_000;
const BACKUP_MS = 5 * 60_000;
/** The game moves on this often, so that whatever happens is heard of as it does. */
const BEAT_MS = 100;
/**
 * And the interface is drawn again once in so many beats, or at once when anything's done. Nobody reads faster than that, and a phone has
 * better things to do. The browser animates whatever has to look smoother.
 */
const LOOK = 3;

class Game {
  sim: Sim | null = null;
  settings: Settings = loadSettings();
  /** The islands that have been finished with. They're read again before they're changed, in case another window has added one. */
  records: Records = readRecords(read(KEYS.records));
  /** 0 is paused. New games and loaded ones both start that way, so nobody comes back to a famine. */
  speed: Speed = 0;
  /** What to go back to when the pause is over. */
  gear: Exclude<Speed, 0> = 1;
  /** Fraction of an hour since the last step, for anything that should glide from one to the next. */
  frac = 0;
  saveFailed = false;
  /**
   * Set when a rule has thrown. The clock is stopped, and the game is back to its last copy, which was this many seconds old. If no
   * copy would open, that's null, and so is the game.
   */
  fault: { what: string; lost: number | null } | null = null;
  /** Another window has taken the game over. This one stands still, and writes nothing. */
  elsewhere = false;
  readonly debug = typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1';

  private last = 0;
  private beats = 0;
  private running = false;
  private lastSave = 0;
  private lastBackup = 0;
  /** Tells this window from any other. */
  private readonly me = Math.random().toString(36).slice(2);
  /** The last copy that was made of this game, whether or not the browser would keep it. */
  private copy = '';
  private seen: { sim: Sim; list: Alert[] } | null = null;
  private listeners = new Set<() => void>();
  private sinks = new Set<(events: SimEvent[]) => void>();

  // -------------------------------------------------------------------------------------------
  // Listeners
  // -------------------------------------------------------------------------------------------

  /** The interface draws itself again when this fires: three times a second, and after every action. */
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
    this.seen = null;
    for (const fn of this.listeners) fn();
  }

  /** What needs seeing to. Several things ask at every redraw, so it's worked out for the first of them. */
  alerts(sim: Sim): Alert[] {
    if (this.seen?.sim !== sim) this.seen = { sim, list: alerts(sim) };
    return this.seen.list;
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
    const old = read(KEYS.save);
    if (old && this.saved().faults.length > 0) write(KEYS.damaged, old);
    this.backUp(old);
    this.start(create(terms));
    this.save();
  }

  private start(sim: Sim): void {
    this.sim = sim;
    this.speed = 0;
    this.gear = 1;
    this.frac = 0;
    this.fault = null;
    this.elsewhere = false;
    this.copy = pack(sim.s, Date.now());
    // Any other window that has a game open will hear of this, and stop.
    write(KEYS.open, this.me);
    this.lastSave = performance.now();
    this.lastBackup = performance.now();
    if (!this.running) {
      this.running = true;
      this.last = performance.now();
      setTimeout(this.beat, BEAT_MS);
      document.addEventListener('visibilitychange', this.onVisibility);
      addEventListener('pagehide', this.onLeave);
      addEventListener('beforeunload', this.onLeave);
      addEventListener('storage', this.onStorage);
    }
    this.notify();
  }

  /** Back to the lid of the box. Saves first. */
  quit(): void {
    this.save();
    this.sim = null;
    this.fault = null;
    this.elsewhere = false;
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

  /** Hours to a second, as things stand. */
  get pace(): number {
    return this.moving ? this.speed * B.TPS : 0;
  }

  /** How many hours will have gone by when the interface is next drawn, for anything that ought to be on its way there by then. */
  get ahead(): number {
    return (this.pace * BEAT_MS * LOOK) / 1000;
  }

  /** Whether time is passing: not while it's paused, over, or there's a dialog in the way. */
  get moving(): boolean {
    return this.sim !== null && this.speed > 0 && !this.sim.s.over && !this.elsewhere && !anyModal();
  }

  /** Lives through some days all at once. For testing: nothing in the game does this. */
  skip(days: number): void {
    const { sim } = this;
    if (sim) step(sim, days * B.HOURS);
    if (sim?.s.over) this.writeUp(sim);
    this.flush();
    this.notify();
  }

  /** By the clock, and not by the frame: asking for a frame makes a browser go over everything that's moving, and there may be nothing new to see. */
  private beat = (): void => {
    setTimeout(this.beat, BEAT_MS);
    const t = performance.now();
    const dt = Math.min(500, Math.max(0, t - this.last));
    this.last = t;
    // A hidden tab stands still.
    if (document.visibilityState === 'hidden') return;
    const { sim } = this;
    if (sim && this.moving) {
      this.frac += (dt / TICK_MS) * this.speed;
      // One hour at a time: whatever happens in one may pause the game before the next.
      while (this.frac >= 1 && this.moving) {
        this.frac--;
        this.safely(() => step(sim));
        // If a rule threw, it's a different game now, and a stopped one.
        if (this.sim !== sim) break;
        if (sim.s.over) this.writeUp(sim);
        this.flush();
      }
      if (!this.moving) this.frac = 0;
    }
    this.flush();
    if (++this.beats % LOOK === 0) this.notify();
    if (sim && t - this.lastSave > AUTOSAVE_MS) this.save();
  };

  /** Runs some of the rules. Null if one of them threw. */
  private safely<T>(run: () => T): T | null {
    try {
      return run();
    } catch (e) {
      this.retreat(e);
      return null;
    }
  }

  /**
   * Whatever the rules were in the middle of is half done and can't be trusted, so the clock stops and the game goes back to the last
   * copy of itself. The player is told: see FaultDialog.
   */
  private retreat(e: unknown): void {
    console.error('A rule failed:', e);
    const { loaded } = recover([this.copy, read(KEYS.save), read(KEYS.backup)]);
    if (loaded) this.start(wake(loaded.state));
    else this.sim = null;
    this.fault = { what: e instanceof Error ? e.message : String(e), lost: loaded && Math.max(0, Math.round((Date.now() - loaded.savedAt) / 1000)) };
    this.notify();
  }

  /** Coming back to a tab, time starts from now. */
  private onVisibility = (): void => {
    if (document.visibilityState === 'hidden') this.save();
    else {
      this.last = performance.now();
      this.stillMine();
    }
  };

  private onLeave = (): void => {
    this.save();
  };

  /** Browsers tell every other window when one of them writes something down. */
  private onStorage = (e: StorageEvent): void => {
    if (e.key === KEYS.open) this.stillMine();
  };

  /** Whether this window still has the game, and if it doesn't, stands it down. A phone may never have passed the message on. */
  private stillMine(): boolean {
    const who = read(KEYS.open);
    if (!this.sim || this.elsewhere || who === null || who === this.me) return !this.elsewhere;
    this.elsewhere = true;
    this.setSpeed(0);
    return false;
  }

  /** Carries on here with whatever the other window saved last, and lets that one know. */
  takeBack(): string | null {
    return this.continueGame();
  }

  // -------------------------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------------------------

  act(a: Action): Result {
    const { sim } = this;
    if (!sim) return { ok: false, why: 'No game is running.' };
    const result = this.safely(() => dispatch(sim, a));
    if (result?.ok && sim.s.over) this.writeUp(sim);
    this.flush();
    this.notify();
    return result ?? { ok: false, why: 'Something went wrong, so that hasn’t been done.' };
  }

  // -------------------------------------------------------------------------------------------
  // Islands that are finished with
  // -------------------------------------------------------------------------------------------

  private change(how: (r: Records) => Records): void {
    this.records = how(readRecords(read(KEYS.records)));
    write(KEYS.records, writeRecords(this.records));
    this.notify();
  }

  /** It's over, however it ended: puts the island in the records. */
  private writeUp(sim: Sim): void {
    this.change((r) => record(r, deedOf(sim)));
    this.save();
  }

  /** It isn't over after all: somebody's gone back to an earlier copy. */
  private reopen(sim: Sim): void {
    if (!sim.s.over) this.change((r) => strike(r, sim.s));
    this.start(sim);
  }

  /** Takes one thing with you, out of the three on offer. */
  keep(id: HeirloomId): void {
    this.change((r) => keep(r, id));
  }

  // -------------------------------------------------------------------------------------------
  // Saving
  // -------------------------------------------------------------------------------------------

  save(): boolean {
    const { sim } = this;
    if (!sim || !this.stillMine()) return false;
    const fault = wrong(sim.s);
    if (fault) {
      this.retreat(new Error(`The ${fault} didn’t add up.`));
      return false;
    }
    const now = performance.now();
    if (now - this.lastBackup > BACKUP_MS) this.backUp(read(KEYS.save));
    this.copy = pack(sim.s, Date.now());
    const ok = write(KEYS.save, this.copy);
    this.lastSave = now;
    this.saveFailed = !ok;
    return ok;
  }

  private backUp(text: string | null): void {
    if (text) write(KEYS.backup, text);
    this.lastBackup = performance.now();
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
    this.reopen(wake(loaded.state));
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
    this.reopen(wake(loaded.state));
    this.save();
  }

  /** Deletes everything. The page reloads afterwards, so nothing stale survives. */
  hardReset(): void {
    this.sim = null;
    remove(KEYS.save);
    remove(KEYS.backup);
    remove(KEYS.damaged);
    remove(KEYS.records);
    location.reload();
  }

  updateSettings(patch: Partial<Settings>): void {
    this.settings = { ...this.settings, ...patch };
    saveSettings(this.settings);
    this.notify();
  }
}

export const game = new Game();
