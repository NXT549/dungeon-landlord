import { B } from '../data/balance';
import type { GameState, LogEntry, LogKind, Sim, SimEvent } from './types';

export const now = (sim: Sim): number => sim.s.tick;
export const secs = (n: number): number => Math.max(1, Math.round(n * B.TPS));
export const newId = (sim: Sim): number => sim.s.nextId++;
export const clamp = (n: number, lo: number, hi: number): number => (n < lo ? lo : n > hi ? hi : n);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export function emit(sim: Sim, e: SimEvent): void {
  if (sim.live) sim.out.push(e);
}

/** Adds to a counter for this run and for all time. */
export function count(sim: Sim, key: string, n = 1): void {
  const run = sim.s.run.stats;
  const life = sim.s.meta.stats;
  run[key] = (run[key] ?? 0) + n;
  life[key] = (life[key] ?? 0) + n;
}

/** Records a personal best. */
export function best(sim: Sim, key: string, value: number): void {
  const run = sim.s.run.stats;
  const life = sim.s.meta.stats;
  if (value > (run[key] ?? 0)) run[key] = value;
  if (value > (life[key] ?? 0)) life[key] = value;
}

/** Records a value that can go down as well as up. */
export function gauge(sim: Sim, key: string, value: number): void {
  sim.s.run.stats[key] = value;
  sim.s.meta.stats[key] = value;
}

export const stat = (s: GameState, key: string): number => s.run.stats[key] ?? 0;

/** Fills `{name}` slots in flavour text. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}

const LOG_LIMIT = 90;

export function log(sim: Sim, kind: LogKind, text: string, extra: Partial<LogEntry> = {}): void {
  // Nobody reads four thousand raid results after a night away. Keep the news.
  if (!sim.live && (kind === 'raid' || kind === 'death' || kind === 'shop')) return;
  const entry: LogEntry = { id: newId(sim), tick: now(sim), kind, text, ...extra };
  const list = sim.s.run.log;
  list.push(entry);
  if (list.length > LOG_LIMIT) list.splice(0, list.length - LOG_LIMIT);
  emit(sim, { t: 'log', entry });
}
