/**
 * Looks inside one bot game: `npm run probe -- [strategy] [minutes] [seed]`.
 * Prints the layout, the ledger, the reviews and what the bot bought, for tuning.
 */
import { fixtureDef, heroDef, tenantDef } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { stat } from '../../src/sim/core';
import { newGame } from '../../src/sim/create';
import { buzz } from '../../src/sim/economy';
import { clock, num } from '../../src/sim/format';
import { guildLevel } from '../../src/sim/heroes';
import type { Action } from '../../src/sim/actions';
import { Bot, type Strategy } from './bot';

const strategy = (process.argv[2] ?? 'balanced') as Strategy;
const minutes = Number(process.argv[3] ?? 15);
const seed = Number(process.argv[4] ?? 1);

const sim = newGame(seed);
const bot = new Bot(sim, strategy, seed);
const bought: string[] = [];
const original = dispatch;
void original;
const every = Number(process.argv[5] ?? 5);
let next = every * 60;
while (bot.real < minutes * 60) {
  const before = { gold: sim.s.run.gold, built: stat(sim.s, 'built'), permits: stat(sim.s, 'upgrades'), reno: stat(sim.s, 'renovated'), dug: stat(sim.s, 'dug') };
  bot.turn();
  const s = sim.s;
  const what: string[] = [];
  if (stat(s, 'built') > before.built) what.push('built');
  if (stat(s, 'upgrades') > before.permits) what.push('permit');
  if (stat(s, 'renovated') > before.reno) what.push('renovated');
  if (stat(s, 'dug') > before.dug) what.push('dug');
  if (what.length > 0) bought.push(`${clock(bot.real)} ${what.join('+')} (${num(before.gold - s.run.gold)}g)`);
  if (bot.real >= next) {
    next += every * 60;
    const run = s.run;
    const b = buzz(sim);
    console.log(`\n== ${clock(bot.real)} real, ${clock((s.tick - run.startedAt) / 10)} game | gold ${num(run.gold)} | rate ${num(run.ledger.rate)}/min | fame ${num(run.fame)} | guild ${guildLevel(sim).toFixed(1)} | buzz ${b.label} ${Math.round(b.share * 100)}% | fee x${run.fee}`);
    console.log(`   raids ${stat(s, 'raids')} kills ${stat(s, 'kills')} (trap ${stat(s, 'kills.trap')}, tenant ${stat(s, 'kills.tenant')}) survivors ${stat(s, 'survivors')} walkouts ${stat(s, 'walkouts')} turnedAway ${stat(s, 'turnedAway')} stolen ${stat(s, 'stolen')}`);
    console.log(`   in: ${Object.entries(run.ledger.inn).map(([k, v]) => `${k} ${num(v)}`).join(', ')}`);
    console.log(`   out: ${Object.entries(run.ledger.out).map(([k, v]) => `${k} ${num(v)}`).join(', ')}`);
    const stars = run.recentStars;
    console.log(`   stars avg ${(stars.reduce((a, x) => a + x, 0) / Math.max(1, stars.length)).toFixed(2)}; topics ${run.reviews.slice(-10).map((r) => r.topic).join(' ')}`);
    run.floors.forEach((f, i) => {
      const rows: string[] = [];
      for (let y = 0; y < 4; y++) {
        const row: string[] = [];
        for (let x = 0; x < 5; x++) {
          const r = f.rooms[y * 5 + x]!;
          const t = sim.tenants.get(r.tenant);
          row.push(!r.dug ? '  ####  ' : !r.fix ? '   ..   ' : `${(t ? tenantDef(t.species).id.slice(0, 4) + t.level : fixtureDef(r.fix).id.slice(0, 6)).padEnd(6)}${r.lvl}${r.on ? ' ' : '-'}`);
        }
        rows.push(row.join('|'));
      }
      console.log(`   floor ${i}:\n     ${rows.join('\n     ')}`);
    });
    for (const t of run.tenants) console.log(`   tenant ${t.name} ${t.species} L${t.level} mood ${Math.round(t.mood)}->${Math.round(t.target)} kills ${t.kills} paid ${num(t.paid)} hp ${num(t.maxHp)} atk ${num(t.atk)}`);
    const parties = run.parties.map((p) => p.heroes.map((h) => `${heroDef(h.cls).id}${h.level}`).join('+'));
    console.log(`   in dungeon: ${parties.join(' / ') || 'nobody'}; queue ${run.queue.length}; legend L${run.legend.level.toFixed(1)} best ${run.legend.best.toFixed(2)}`);
    console.log(`   shop: stock ${JSON.stringify(run.shop.stock)} rack ${run.shop.rack.length} sold ${stat(s, 'sold')} resold ${stat(s, 'resold')}`);
    console.log(`   bought: ${bought.splice(0).join('; ')}`);
  }
}
void ({} as Action);
