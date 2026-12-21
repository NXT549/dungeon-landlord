import { B, CURIOS, CURIO_SETS, fixtureDef, heroDef, tenantDef, zoneAt } from '../data';
import { DEATH_BY_POISON, DEATH_BY_TENANT, DEATH_BY_TRAP, REGULAR_DEATH } from '../data/flavour';
import { count, emit, fill, gauge, log } from './core';
import { addFame, earn, incomeRate, spend } from './economy';
import { inherit, type Cause } from './gear';
import { typicalPurse } from './heroes';
import { mod, refreshMods } from './mods';
import { chance, pick, weighted } from './rng';
import { giveXp, rentShare } from './tenants';
import type { Hero, Party, Sim } from './types';

/** Chance that a dead hero leaves something odd behind. */
const CURIO_CHANCE = 0.016;
const INSURANCE_PAYOUT = 1.3;

/** Remembers whether a hero made it, for the Buzz dial. */
export function recordOutcome(sim: Sim, died: boolean): void {
  const list = sim.s.run.outcomes;
  list.push(died ? 1 : 0);
  if (list.length > B.buzzWindow) list.shift();
}

/** Fame one hero's good word is worth, before stars. */
export function fameWorth(h: Hero): number {
  return B.fameBase * B.fameGrowth ** (h.level - 1) * heroDef(h.cls).fame;
}

/** A hero's last moment on the premises. Their purse and their gear stay. */
export function slay(sim: Sim, p: Party, h: Hero, cause: Cause): void {
  const s = sim.s;
  const run = s.run;
  h.alive = false;
  h.hp = 0;
  p.lost++;
  emit(sim, { t: 'die', party: p.id, id: h.id, floor: p.floor, cell: p.cell, cls: h.cls, big: h.level >= 30 || p.kind === 'royal' });
  // Kevin only ever faints.
  if (h.cls === 'legend') return;

  const room = run.floors[p.floor]!.rooms[p.cell]!;
  const where = zoneAt(p.floor).code;
  const fixName = cause.by === 'trap' ? fixtureDef(cause.fix).name : '';
  p.facts.fallen.push({ name: h.name, by: cause.by === 'tenant' ? cause.name : cause.by === 'trap' ? fixName : 'poison' });
  if (cause.by === 'tenant') p.facts.killer = cause.id;
  recordOutcome(sim, true);
  count(sim, 'kills');
  count(sim, `kills.${h.cls}`);
  room.kills++;

  let purse = h.purse;
  h.purse = 0;
  if (cause.by === 'tenant') {
    const t = sim.tenants.get(cause.id);
    count(sim, 'kills.tenant');
    count(sim, `kills.by.${cause.species}`);
    if (t) {
      purse *= 1 + (tenantDef(t.species).pickpocket ?? 0);
      const mine = purse * rentShare(sim, t);
      room.pileRent += mine;
      p.earned += mine;
      t.paid += mine;
      t.kills++;
      t.glee += 3;
      giveXp(sim, t, 1);
      for (const id of p.foes) if (id !== t.id) {
        const pal = sim.tenants.get(id);
        if (pal && pal.ko === 0) giveXp(sim, pal, 0.4);
      }
    }
  } else {
    count(sim, 'kills.trap');
    room.pile += purse;
    p.earned += purse;
  }

  if (h.insured) {
    count(sim, 'kills.insured');
    p.earned += earn(sim, 'Insurance', typicalPurse(h.level) * INSURANCE_PAYOUT);
  }

  for (const g of [h.weapon, h.armor, h.trinket]) {
    if (!g) continue;
    room.drops.push(inherit(sim, g, h.name, cause, fixName));
    p.facts.gear++;
  }
  h.weapon = null;
  h.armor = null;
  h.trinket = null;
  emit(sim, { t: 'pile', floor: p.floor, cell: p.cell });

  if (sim.mods.deathFame > 0) addFame(sim, -fameWorth(h) * sim.mods.deathFame, true);
  if (p.kind === 'inspector') {
    const fine = Math.min(run.gold, incomeRate(sim) * 3);
    if (fine > 0) spend(sim, 'Letters', fine);
    log(sim, 'event', `${h.name} will not be completing the report. The fine arrived before the body was cold.`, { where, gold: -fine });
  }
  dropCurio(sim, p);

  const lines = cause.by === 'trap' ? (DEATH_BY_TRAP[cause.fix] ?? DEATH_BY_TRAP.spikes!) : cause.by === 'tenant' ? DEATH_BY_TENANT : DEATH_BY_POISON;
  if (sim.live) log(sim, 'death', fill(pick(s, 'text', lines), { h: h.name, t: cause.by === 'tenant' ? cause.name : '', w: where }), { where });
  if (h.regular > 0) mournRegular(sim, h);
}

function mournRegular(sim: Sim, h: Hero): void {
  const run = sim.s.run;
  const r = run.regulars.find((x) => x.id === h.regular);
  if (!r) return;
  run.regulars = run.regulars.filter((x) => x.id !== r.id);
  count(sim, 'regularsLost');
  if (r.visits >= 3) log(sim, 'news', fill(pick(sim.s, 'text', REGULAR_DEATH), { h: r.name, n: r.visits }));
}

function dropCurio(sim: Sim, p: Party): void {
  const s = sim.s;
  if (!chance(s, 'world', CURIO_CHANCE * mod(sim, 'curio', 1))) return;
  const depth = p.floor;
  const sets = CURIO_SETS.filter((set) => set.zone <= depth).map((set) => set.id);
  const pool = CURIOS.filter((c) => sets.includes(c.set));
  if (pool.length === 0) return;
  // New finds are likelier than repeats, so the last piece of a set isn't hopeless.
  const c = weighted(s, 'world', pool, (x) => (4 - x.rarity) * ((s.meta.curios[x.id] ?? 0) > 0 ? 0.35 : 1));
  const fresh = (s.meta.curios[c.id] ?? 0) === 0;
  s.meta.curios[c.id] = (s.meta.curios[c.id] ?? 0) + 1;
  count(sim, 'curios');
  if (fresh) {
    gauge(sim, 'gauge.curioKinds', Object.keys(s.meta.curios).length);
    refreshMods(sim);
    log(sim, 'news', `Lost property: ${c.name}. ${c.blurb}`);
  }
  emit(sim, { t: 'curio', id: c.id, name: c.name, fresh });
}
