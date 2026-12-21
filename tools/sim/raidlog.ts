/**
 * Prints raids as text: `npm run raidlog -- [seed] [minutes]`.
 * Handy for checking how fights and routes read without opening a browser.
 */
import { B, fixtureDef, heroDef, tenantDef, zoneAt } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { newGame } from '../../src/sim/create';
import { num } from '../../src/sim/format';
import { step } from '../../src/sim/step';
import type { Party, Sim, SimEvent } from '../../src/sim/types';

const seed = Number(process.argv[2] ?? 7);
const minutes = Number(process.argv[3] ?? 4);

const sim = newGame(seed);
const known = new Map<number, string>();

const stamp = (): string => {
  const s = Math.floor(sim.s.tick / B.TPS);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const say = (text: string): void => console.log(`${stamp()}  ${text}`);

function learn(s: Sim): void {
  for (const p of [...s.s.run.parties, ...s.s.run.queue]) for (const h of p.heroes) known.set(h.id, h.name);
}

const party = (id: number): Party | undefined => sim.s.run.parties.find((p) => p.id === id);
const hero = (id: number): string => known.get(id) ?? `hero ${id}`;
const tenant = (id: number): string => sim.tenants.get(id)?.name ?? `tenant ${id}`;

function tell(e: SimEvent): void {
  switch (e.t) {
    case 'enter': {
      const p = party(e.party);
      if (p) say(`--- ${p.heroes.map((h) => `${h.name} (${heroDef(h.cls).name} ${h.level})`).join(', ')} ride the lift to ${zoneAt(p.floor).code}`);
      return;
    }
    case 'trap':
      say(`      ${fixtureDef(e.fix).name} ${e.how === 'fire' ? 'goes off' : e.how === 'disarm' ? 'is disarmed' : 'is spotted and avoided'}`);
      return;
    case 'hit':
      if (e.how === 'miss') say(`        ${e.side === 'hero' ? hero(e.id) : tenant(e.id)} dodges`);
      else say(`        ${e.side === 'hero' ? hero(e.id) : tenant(e.id)} ${e.how === 'heal' ? '+' : '-'}${num(e.n)}${e.how === 'crit' ? ' (critical!)' : e.how === 'poison' ? ' (poison)' : ''}`);
      return;
    case 'bait':
      say('      The chest is empty now.');
      return;
    case 'buy':
      say(`      ${hero(e.hero)} buys a ${e.item} for ${num(e.price)}`);
      return;
    case 'say':
      say(`      ${hero(e.hero)}: "${e.text}"`);
      return;
    case 'ko':
      say(`      ${tenant(e.tenant)} is out cold`);
      return;
    case 'help':
      say(`      ${tenant(e.tenant)} runs over to help`);
      return;
    case 'unlock':
      say(`  *** New: ${e.name}`);
      return;
    case 'goal':
      say(`  *** Goal: ${e.title}`);
      return;
    case 'log':
      say(`  [${e.entry.kind}] ${e.entry.text}${e.entry.result ? ` (${e.entry.result})` : ''}${e.entry.gold ? ` ${num(e.entry.gold)}g` : ''}${e.entry.fame ? ` ${num(e.entry.fame)} fame` : ''}`);
      return;
    case 'review':
      say(`  "${e.text}" ${'★'.repeat(e.stars)}${'☆'.repeat(5 - e.stars)} ${e.name}`);
      return;
    default:
  }
}

const doIt = (a: Parameters<typeof dispatch>[1]): void => {
  const r = dispatch(sim, a);
  if (!r.ok) say(`      (couldn't ${a.do}: ${r.why})`);
};

say(`${sim.s.run.name}, seed ${seed}. ${num(sim.s.run.gold)} gold.`);
doIt({ do: 'build', floor: 0, cell: 6, fix: 'spikes' });
doIt({ do: 'build', floor: 0, cell: 12, fix: 'spikes' });
doIt({ do: 'cheat', what: 'gold', n: 200 });

const end = minutes * 60 * B.TPS;
let furnished = false;
while (sim.s.tick < end) {
  learn(sim);
  if (sim.s.tick % 20 === 0) {
    if (sim.s.run.queue.length > 0 && sim.s.run.parties.length === 0) doIt({ do: 'gates' });
    if (sim.s.run.floors[0]!.rooms.some((r) => r.pile > 0 || r.pileRent > 0 || r.drops.length > 0)) doIt({ do: 'collectAll' });
    if (sim.s.run.floors[0]!.rooms.some((r) => r.fix === 'spikes' && r.charges === 0)) doIt({ do: 'rearmAll' });
    if (!furnished && sim.s.run.unlocked['fixture.lair'] !== undefined && sim.s.run.applicants.length > 0) {
      furnished = true;
      doIt({ do: 'build', floor: 0, cell: 7, fix: 'lair' });
      const a = sim.s.run.applicants[0]!;
      say(`      ${a.name} the ${tenantDef(a.species).name} applies. Previous address: ${a.previous} Reason for leaving: ${a.reason}`);
      doIt({ do: 'hire', applicant: a.id, floor: 0, cell: 7 });
    }
  }
  step(sim, 1);
  for (const e of sim.out.splice(0)) tell(e);
}
const b = sim.s.run;
say(`${num(b.gold)} gold, ${b.fame.toFixed(1)} fame, ${b.stats.raids ?? 0} raids, ${b.stats.kills ?? 0} dead, ${b.stats.survivors ?? 0} out.`);
