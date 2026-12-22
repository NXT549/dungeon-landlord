/** `npm run sim -- [minutes] [window] [seed]`: plays the game with the bot and prints when things happen. */
import { B, BUSINESSES, REGIONS } from '../../src/data';
import { owned } from '../../src/sim/business';
import { clock, num } from '../../src/sim/format';
import { play } from './bot';

const minutes = Number(process.argv[2] ?? 30);
const seed = Number(process.argv[4] ?? 1);
const report = play(seed, minutes, Number(process.argv[3] ?? 30) * 60, true);
for (const r of report.reigns) console.log(`Reign ended at ${clock(r.at)}: ${r.minutes} min, ${r.regions} regions, +${r.crowns} Crowns (${r.total} in all).`);
for (const e of report.events) console.log(`${clock(e.at).padStart(8)}  ${e.what}`);
console.log('\n  minute      income/s    earned     might    renown   regions');
for (const s of report.samples) if (s.at % 180 === 0) console.log(`${String(s.at / 60).padStart(8)}  ${num(s.rate).padStart(12)}  ${num(s.earned).padStart(8)}  ${num(s.might).padStart(8)}  ${num(s.renown).padStart(8)}  ${String(s.regions).padStart(8)}`);
const w = report.sim.s.run.stats;
console.log(`\nAttacks ${w.attacks ?? 0}, won ${w.victories ?? 0}. Raids repelled ${w.repelled ?? 0}, regions lost ${w.raided ?? 0}.`);
console.log(`\n${report.purchases} purchases. Longest wait in the first ${process.argv[3] ?? 30} min: ${clock(report.longestGap)} (ending at ${clock(report.gapAt)}).`);
const crowned = report.sim.s.meta.crowned;
if (crowned !== null) {
  // Home isn't counted, so one short of the lot is two fewer than there are.
  const waiting = report.samples.findLastIndex((s) => s.regions < REGIONS.length - 2) + 1;
  const from = report.samples[waiting]!.at;
  console.log(`Seed ${seed}: whole map held at ${clock(crowned / B.TPS)}, ${clock(crowned / B.TPS - from)} after all but one region.`);
}
console.log(`After ${minutes} min: ${num(report.sim.s.run.earned)} earned. ${BUSINESSES.map((b) => `${b.name} ${owned(report.sim, b.id)}`).join(', ')}.`);
