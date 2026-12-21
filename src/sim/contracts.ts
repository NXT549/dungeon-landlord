import { B, CONTRACTS, contractDef } from '../data';
import { count, emit, fill, log, newId, now, secs, stat } from './core';
import { addFame, earn, incomeRate } from './economy';
import { mod } from './mods';
import { test } from './progress';
import { int, pick, weighted } from './rng';
import type { Contract, Result, Sim } from './types';

export const contractText = (c: Contract): string => fill(contractDef(c.def).text, { n: c.n });
export const contractProgress = (sim: Sim, c: Contract): number =>
  c.state === 'offer' ? 0 : c.state === 'done' ? c.n : Math.min(c.n, stat(sim.s, contractDef(c.def).counter) - c.from);
export const contractSlots = (sim: Sim): number => Math.round(mod(sim, 'contractSlots', B.contractSlots));

function offer(sim: Sim): void {
  const run = sim.s.run;
  const taken = run.contracts.map((c) => c.def);
  const pool = CONTRACTS.filter((d) => !taken.includes(d.id) && (!d.needs || test(sim, d.needs)));
  if (pool.length === 0) return;
  const d = weighted(sim.s, 'world', pool, () => 1);
  // Busier dungeons get bigger orders.
  const scale = 1 + 0.45 * (run.floors.length - 1);
  const n = Math.round((d.n[0] + int(sim.s, 'world', d.n[1] - d.n[0] + 1)) * (d.counter === 'thrillMinutes' ? 1 : scale));
  run.contracts.push({
    id: newId(sim), def: d.id, n, from: 0,
    pay: Math.round(d.pay * incomeRate(sim) * mod(sim, 'contractReward', 1)),
    favours: d.favours,
    fame: d.fame ? Math.max(1, Math.round(run.fame * d.fame)) : 0,
    ends: now(sim) + secs(B.contractOffer),
    seconds: d.minutes * 60,
    state: 'offer',
  });
}

export function contractsTick(sim: Sim): void {
  const run = sim.s.run;
  if (run.unlocked['tab.guild'] === undefined) return;
  const t = now(sim);
  for (const c of run.contracts) {
    if (c.state !== 'active' || contractProgress(sim, c) < c.n) continue;
    c.state = 'done';
    log(sim, 'news', `${contractDef(c.def).client}: satisfied. Payment is waiting on the Guild Board.`);
    emit(sim, { t: 'contract', id: c.id });
  }
  const late = run.contracts.filter((c) => c.state !== 'done' && t >= c.ends);
  if (late.length > 0) {
    run.contracts = run.contracts.filter((c) => !late.includes(c));
    for (const c of late) if (c.state === 'active') log(sim, 'news', `${contractDef(c.def).client} gave up waiting. They’ve sent a stern leaf.`);
  }
  if (t >= run.contractAt) {
    if (run.contracts.filter((c) => c.state === 'offer').length < contractSlots(sim)) offer(sim);
    run.contractAt = t + secs(B.contractEvery);
  }
}

const find = (sim: Sim, id: number): Contract | undefined => sim.s.run.contracts.find((c) => c.id === id);

export function acceptContract(sim: Sim, id: number): Result {
  const c = find(sim, id);
  if (!c || c.state !== 'offer') return { ok: false, why: 'That one’s gone.' };
  if (sim.s.run.contracts.filter((x) => x.state !== 'offer').length >= contractSlots(sim) + 1) return { ok: false, why: 'You’ve enough on your plate.' };
  c.state = 'active';
  c.from = stat(sim.s, contractDef(c.def).counter);
  c.ends = now(sim) + secs(c.seconds);
  return { ok: true };
}

export function claimContract(sim: Sim, id: number): Result {
  const c = find(sim, id);
  if (!c || c.state !== 'done') return { ok: false, why: 'It isn’t finished.' };
  sim.s.run.contracts = sim.s.run.contracts.filter((x) => x.id !== id);
  const gold = earn(sim, 'Contracts', c.pay, true);
  sim.s.run.favours += c.favours;
  const fame = c.fame > 0 ? addFame(sim, c.fame, true) : 0;
  count(sim, 'contracts');
  log(sim, 'news', `${contractDef(c.def).client} paid up. ${pick(sim.s, 'text', ['In coins, mostly.', 'They’d like a receipt.', 'They’ll be in touch.'])}`, { gold, fame });
  return { ok: true };
}

export function declineContract(sim: Sim, id: number): Result {
  const c = find(sim, id);
  if (!c) return { ok: false, why: 'That one’s gone.' };
  sim.s.run.contracts = sim.s.run.contracts.filter((x) => x.id !== id);
  return { ok: true };
}
