/**
 * Offline performance check: `npx tsx tools/sim/perf.ts [minutes] [seed] [--profile]`.
 * Plays the balanced bot into the late game (several floors, many tenants, a long queue), then times
 * twelve hours of offline catch-up with the cap raised to twelve hours by the Night Porter perk: the
 * worst case a player can hit. Run it with nothing else busy; the target is about two seconds.
 * `--profile` also writes a CPU profile of just the catch-up to test-results/catchup.cpuprofile.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { Session } from 'node:inspector/promises';
import { attach, newGame } from '../../src/sim/create';
import { clock, num } from '../../src/sim/format';
import { refreshMods } from '../../src/sim/mods';
import { catchUp, offlineCap } from '../../src/sim/offline';
import { Bot } from './bot';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const profile = process.argv.includes('--profile');
const minutes = Number(args[0] ?? 110);
const seed = Number(args[1] ?? 1);

const sim = newGame(seed);
const bot = new Bot(sim, 'balanced', seed);
while (bot.real < minutes * 60 && !sim.s.meta.between && !sim.s.run.legend.atDoor) bot.turn();

sim.s.meta.perks['nightporter'] = Math.max(1, sim.s.meta.perks['nightporter'] ?? 0);
refreshMods(sim);
// Measure a freshly loaded copy, the way the game does it when you come back.
const loaded = attach(JSON.parse(JSON.stringify(sim.s)));
const run = loaded.s.run;
console.log(
  `State after ${clock(bot.real)} of play: ${run.floors.length} floors, ${run.tenants.length} tenants, ` +
    `${run.parties.length} parties inside, ${run.queue.length} queuing, gold ${num(run.gold)}. Offline cap ${offlineCap(loaded) / 3600} h.`,
);

const session = profile ? new Session() : null;
if (session) {
  session.connect();
  await session.post('Profiler.enable');
  await session.post('Profiler.start');
}
const t0 = performance.now();
const report = catchUp(loaded, 12 * 3600);
const ms = performance.now() - t0;
if (session) {
  const { profile: data } = await session.post('Profiler.stop');
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/catchup.cpuprofile', JSON.stringify(data));
  session.disconnect();
}
console.log(
  `Twelve hours away: ${clock(report.counted)} simulated in ${(ms / 1000).toFixed(2)} s. ` +
    `${num(report.raids)} parties, ${num(report.gold)} gold, ${num(report.kills)} heroes lost.`,
);
process.exitCode = ms < 2500 ? 0 : 1;
