/** Prints, per seed, the longest wait for something new in the first hour and where it falls.
 *  npx tsx tools/sim/gaps.ts [unlock keys to time, e.g. upgrade.muzak fixture.statue] */
import { newGame } from '../../src/sim/create';
import { Bot } from './bot';
const keys = process.argv.slice(2);
for (const seed of [1, 2, 3, 4, 5]) {
  const sim = newGame(seed);
  const bot = new Bot(sim, 'balanced', seed);
  bot.play(3700);
  const list = bot.unlocks.filter((u) => u.real <= 3600);
  let prev = 0;
  let prevKey = 'start';
  let worst = 0;
  const gaps: string[] = [];
  for (const u of [...list, { real: 3600, key: '(60)' }]) {
    if (u.real - prev > 210) gaps.push(`${(prev / 60).toFixed(1)} ${prevKey} → ${(u.real / 60).toFixed(1)} ${u.key}`);
    worst = Math.max(worst, u.real - prev);
    prev = u.real;
    prevKey = u.key;
  }
  const at = keys.map((k) => `${k.replace(/^\w+\./, '')} ${((bot.unlocks.find((u) => u.key === k)?.real ?? NaN) / 60).toFixed(1)}`).join(', ');
  console.log(`seed ${seed}: worst ${(worst / 60).toFixed(1)} | floors ${bot.floors.map((f) => (f / 60).toFixed(1)).join(', ')} | ${at}\n   ${gaps.join(' | ') || 'none'}`);
}
