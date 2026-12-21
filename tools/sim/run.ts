/**
 * The balance report: `npm run sim` (or `npm run sim -- --seeds 5 --quick`).
 * Plays whole runs with bots and checks them against the pacing targets in DESIGN.md.
 */
import { writeFileSync } from 'node:fs';
import { zoneAt } from '../../src/data';
import { stat } from '../../src/sim/core';
import { newGame } from '../../src/sim/create';
import { clock, num } from '../../src/sim/format';
import { guildLevel } from '../../src/sim/heroes';
import { Bot, type Strategy } from './bot';

const args = process.argv.slice(2);
const flag = (name: string, fallback: number): number => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};
const seeds = flag('seeds', 3);
const quick = args.includes('--quick');
const json = args.includes('--json');

interface RunResult {
  seed: number;
  firstBuy: number;
  firstUpgrade: number;
  unlockGaps: number[];
  floors: number[];
  prestige1: number;
  prestige2: number;
  gold90: Record<Strategy, number>;
  marks: Bot['marks'];
  /** Real seconds run two took to reach each floor, against run one. */
  run2Floors: number[];
  kevinAtEnd: number;
  deeds: number;
  unlocks: { real: number; key: string }[];
}

const minutes = (s: number): string => (Number.isFinite(s) && s >= 0 ? clock(s) : '—');

function playSeed(seed: number): RunResult {
  // The balanced bot, through the first prestige and into run two.
  const sim = newGame(seed);
  const bot = new Bot(sim, 'balanced', seed);
  const limit = quick ? 3 * 3600 : 6 * 3600;
  bot.play(limit, (b) => b.runEnds.length >= 1);
  const end1 = bot.runEnds[0]?.real ?? Infinity;
  const floors1 = [...(bot.floorsByRun[0] ?? [])];
  const kevinAtEnd = sim.s.meta.runs[0] ? sim.s.run.legend.level : sim.s.run.legend.level;
  const deeds = bot.runEnds[0]?.deeds ?? 0;
  let run2Floors: number[] = [];
  let end2 = Infinity;
  if (Number.isFinite(end1)) {
    // Run two: keep playing until it reaches the same depth as run one, or ends.
    bot.play(limit, (b) => b.runEnds.length >= 2 || (b.floorsByRun[1]?.length ?? 0) >= floors1.length);
    run2Floors = [...(bot.floorsByRun[1] ?? [])];
    end2 = bot.runEnds[1] ? bot.runEnds[1].real - (bot.runStarts[1] ?? 0) : Infinity;
  }

  // Unlock pacing in the first hour: gaps between moments when something new appeared.
  const times = [0, ...bot.unlocks.filter((u) => u.real <= 3600).map((u) => u.real)].sort((a, b) => a - b);
  const moments: number[] = [];
  for (const t of times) if (moments.length === 0 || t - moments.at(-1)! > 20) moments.push(t);
  const gaps = moments.slice(1).map((t, i) => t - moments[i]!);

  // Pillar 2: the extremes against the balanced bot, 90 minutes each.
  const gold90 = {} as Record<Strategy, number>;
  for (const strategy of ['balanced', 'killer', 'pacifist'] as Strategy[]) {
    const s = newGame(seed);
    new Bot(s, strategy, seed).play(90 * 60);
    gold90[strategy] = stat(s.s, 'goldEarned');
  }
  return {
    seed,
    firstBuy: bot.purchases[0] ?? Infinity,
    firstUpgrade: bot.purchases.find((t, i) => i > 0 && t > 0) ?? Infinity,
    unlockGaps: gaps,
    floors: floors1,
    prestige1: end1,
    prestige2: end2,
    gold90,
    marks: bot.marks,
    run2Floors,
    kevinAtEnd,
    deeds,
    unlocks: bot.unlocks.filter((u) => u.real < end1),
  };
}

const t0 = performance.now();
const results: RunResult[] = [];
for (let seed = 1; seed <= seeds; seed++) results.push(playSeed(seed));
const took = (performance.now() - t0) / 1000;

const median = (xs: number[]): number => {
  const v = xs.filter(Number.isFinite).sort((a, b) => a - b);
  return v.length === 0 ? Infinity : v[Math.floor(v.length / 2)]!;
};

// ---------------------------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------------------------

const lines: string[] = [];
const out = (s = ''): void => {
  lines.push(s);
};

const r0 = results[0]!;
out(`Balance sim: ${seeds} seed(s), ${quick ? 'quick' : 'full'} mode, ${took.toFixed(1)} s.`);
out('Times are real minutes: 1x until floor 2, then half the time at 2x (and a third each at 1x, 2x, 4x once Time Share is owned).');
out();
out('Milestones (median across seeds)');
out('| Milestone | Time |');
out('|---|---|');
out(`| First purchase | ${minutes(median(results.map((r) => r.firstBuy)))} |`);
for (let i = 0; i < 5; i++) {
  const t = median(results.map((r) => r.floors[i] ?? Infinity));
  if (Number.isFinite(t)) out(`| Floor ${i + 2} (${zoneAt(i + 1).name}) | ${minutes(t)} |`);
}
out(`| First prestige | ${minutes(median(results.map((r) => r.prestige1)))} |`);
out();
out('Per seed: floors 2, 3, 4 | first prestige | Deeds | longest wait for something new in the first hour');
for (const r of results) out(`- seed ${r.seed}: ${r.floors.map(minutes).join(', ')} | ${minutes(r.prestige1)} | ${r.deeds} Deeds | ${minutes(Math.max(0, ...r.unlockGaps))}`);
out();

const maxGap = median(results.map((r) => Math.max(0, ...r.unlockGaps)));
const midGap = median(results.flatMap((r) => r.unlockGaps));
const worstGap = Math.max(0, ...results.flatMap((r) => r.unlockGaps));
const floor2 = median(results.map((r) => r.floors[0] ?? Infinity));
const p1 = median(results.map((r) => r.prestige1));
const sameDepth = median(results.map((r) => (r.run2Floors.length > 0 && r.floors.length > 0 ? r.run2Floors.at(-1)! / r.floors[r.run2Floors.length - 1]! : Infinity)));
const killer = median(results.map((r) => r.gold90.killer / r.gold90.balanced));
const pacifist = median(results.map((r) => r.gold90.pacifist / r.gold90.balanced));

const check = (label: string, value: string, pass: boolean): void => out(`| ${label} | ${value} | ${pass ? 'pass' : 'FAIL'} |`);
out('Pacing targets');
out('| Target | Result | |');
out('|---|---|---|');
check('First purchase within 30 s', minutes(median(results.map((r) => r.firstBuy))), median(results.map((r) => r.firstBuy)) <= 30);
check(
  'Something new every 2–5 min in the first hour',
  `median gap ${minutes(midGap)}, longest ${minutes(maxGap)} (typical seed), ${minutes(worstGap)} (worst seed)`,
  midGap <= 300 && maxGap <= 300,
);
check('Floor 2 at 10–15 min', minutes(floor2), floor2 >= 600 && floor2 <= 900);
check('First prestige at 2–3 h', minutes(p1), p1 >= 7200 && p1 <= 10800);
check('Run two reaches the same depth in ≤60% of the time', Number.isFinite(sameDepth) ? `${Math.round(sameDepth * 100)}%` : '—', sameDepth <= 0.6);
check('Kill-everyone earns under half the balanced gold (90 min)', `${Math.round(killer * 100)}%`, killer < 0.5);
check('Save-everyone earns under half the balanced gold (90 min)', `${Math.round(pacifist * 100)}%`, pacifist < 0.5);
out();

out(`Run one, seed ${r0.seed}: every 15 minutes`);
out('| Real | Gold | Income/min | Fame | Floors | Guild lvl | Died | Kevin lvl | Kevin depth | Tenants | Permits |');
out('|---|---|---|---|---|---|---|---|---|---|---|');
for (const m of r0.marks.filter((_, i) => i % 3 === 0)) {
  const guild = 1 + 5.2 * Math.log2(1 + m.fame / 12);
  out(
    `| ${minutes(m.real)} | ${num(m.gold)} | ${num(m.rate)} | ${num(m.fame)} | ${m.floors} | ${guild.toFixed(0)} | ${Math.round(m.buzz * 100)}% | ${m.kevin.toFixed(1)} | ${m.depth.toFixed(2)} | ${m.tenants} | ${m.permits} |`,
  );
}
out();
out(`Deeds at first prestige: ${results.map((r) => r.deeds).join(', ')}.`);
out();
out(`Unlocks in run one, seed ${r0.seed}, first hour:`);
out(r0.unlocks.filter((u) => u.real <= 3600).map((u) => `${minutes(u.real)} ${u.key}`).join(' · '));
out(`Run two floors (real time from its start): ${r0.run2Floors.map(minutes).join(', ') || '—'}.`);
void guildLevel;

const text = lines.join('\n');
console.log(text);
writeFileSync('tools/sim/last-report.md', `${text}\n`);
if (json) writeFileSync('tools/sim/last-report.json', JSON.stringify(results, null, 1));
