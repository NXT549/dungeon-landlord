/**
 * Plays whole games and prints how they went: `npm run sim -- [how many games, or "3," for one seed] [years] [lease] [who] [-v]`.
 * Who plays: `bot` knows what it's doing, `steward` only does what the steward's list says, `nobody` lets it run.
 */
import { B, LEASES, type LeaseId } from '../../src/data';
import { create, dayOf, foodDays, mood, netWorth, profit, seasonNo, step, type Sim } from '../../src/sim';
import { play } from './bot';
import { follow } from './steward';

const PLAYERS: Record<string, (sim: Sim) => void> = { bot: (sim) => play(sim), steward: follow, nobody: () => {} };
const [seeds = '3', years = '10', lease = 'fair', who = 'bot'] = process.argv.slice(2);
const daily = PLAYERS[who] ?? PLAYERS.bot!;
const list = seeds.includes(',') ? seeds.split(',').filter(Boolean).map(Number) : Array.from({ length: Number(seeds) }, (_, i) => i + 1);
const verbose = list.length === 1;
const at = (n: number, d = 0): string => n.toFixed(d).padStart(7);

console.log('seed  village  market borough  freehold  prince  over      people  worth  coin  mood  left  died  kept broken');
for (const seed of list) {
  const sim = create({ seed, lease: (lease in LEASES ? lease : 'fair') as LeaseId, name: 'Bot' });
  const when: Record<string, string> = {};
  const day = (): string => `y${(dayOf(sim.s.tick) / (B.DAYS * 4) + 1).toFixed(1)}`;
  if (verbose) console.log('season  people  mood   food   coin   worth  profit  built  land');
  for (let d = 0; d < Number(years) * B.DAYS * 4 && !sim.s.over; d++) {
    step(sim, d === 0 ? 3 : 24);
    daily(sim);
    for (const e of sim.out) {
      if (e.t === 'charter') when[`r${e.rank}`] ??= day();
      if (e.t === 'won') when[e.how] ??= day();
      if (e.t === 'season' && verbose) {
        const last = sim.s.ledger.past.at(-1)!;
        console.log(String(seasonNo(sim.s.tick)).padStart(5), at(last.people), at(mood(sim)), at(foodDays(sim), 1), at(last.coin), at(last.worth), at(profit(last.book)), at(sim.s.buildings.length), at(sim.plan.parcels));
      }
      if (verbose && ['event', 'died', 'left', 'broken', 'defaulted', 'charter', 'overdrawn', 'built', 'won'].includes(e.t) && process.argv.includes('-v')) console.log('      ', day(), JSON.stringify(e));
    }
    sim.out.length = 0;
  }
  const { s } = sim;
  const c = (k: string): string => String(s.count[k] ?? 0).padStart(6);
  console.log(
    String(seed).padStart(4), ...['r1', 'r2', 'r3', 'r4', 'prince'].map((k) => (when[k] ?? '-').padStart(8)), (s.over ? `${s.over} ${day()}` : '-').padStart(10),
    at(s.settlers.length), at(netWorth(sim)), at(s.coin), at(mood(sim)), c('left'), c('died'), c('kept'), c('broken'),
  );
}
