import { B, zoneAt } from '../data';
import { RESULT_QUIPS } from '../data/flavour';
import { endFight } from './combat';
import { count, emit, log } from './core';
import { fameWorth, recordOutcome } from './deaths';
import { addFame, earn } from './economy';
import { legendFinish } from './legend';
import { mod } from './mods';
import { rememberVisit } from './regulars';
import { rate, starFame, thrill, writeReview } from './reviews';
import { pick } from './rng';
import type { Party, Sim } from './types';

const partyName = (p: Party): string => {
  const lead = p.heroes.find((h) => h.cls !== 'legend') ?? p.heroes[0]!;
  const others = p.heroes.length - 1;
  return others === 0 ? lead.name : `${lead.name} and ${others === 1 ? 'friend' : `${others} friends`}`;
};

/** "2 dead (Spike Pit, Grub), 1 out" */
function resultLine(p: Party, survivors: number, how: 'dead' | 'fled' | 'out', stars: number): string {
  const parts: string[] = [];
  if (p.facts.fallen.length > 0) parts.push(`${p.facts.fallen.length} dead (${[...new Set(p.facts.fallen.map((f) => f.by))].join(', ')})`);
  if (survivors > 0) parts.push(`${survivors} ${how === 'fled' ? 'fled' : 'out'}`);
  if (stars > 0) parts.push(`${Math.round(stars)}★`);
  if (p.facts.gear > 0) parts.push(`${p.facts.gear} ${p.facts.gear === 1 ? 'item' : 'items'} left behind`);
  return parts.join(' · ');
}

/** A raid is over. Everyone who can walk goes home and talks about it. */
export function finish(sim: Sim, p: Party, how: 'dead' | 'fled' | 'out'): void {
  if (p.phase === 'gone') return;
  endFight(sim, p, 'won');
  p.phase = 'gone';
  const run = sim.s.run;
  run.parties = run.parties.filter((x) => x !== p);
  count(sim, 'raids');

  const guests = p.heroes.filter((h) => h.cls !== 'legend');
  const out = guests.filter((h) => h.alive);
  if (how === 'dead' && p.loot > 0) {
    // Nobody left to carry it.
    run.floors[p.floor]!.rooms[p.cell]!.pile += p.loot;
    p.loot = 0;
    emit(sim, { t: 'pile', floor: p.floor, cell: p.cell });
  }
  if (guests.length === 4 && out.length === 0) count(sim, 'wipes4');

  let stars = 0;
  let fame = 0;
  if (out.length > 0) {
    const left = how === 'fled' ? 'fled' : 'out';
    const verdict = rate(sim, p, left);
    stars = verdict.stars;
    const worth = starFame(stars) * (left === 'fled' ? B.fledFame : 1) * (1 + p.facts.fameBonus);
    const mugs = Math.min(0.9, mod(sim, 'souvenirs', 0));
    let spent = 0;
    for (const h of out) {
      // A bad review always counts. A good one only travels if there's a story in it.
      const gained = addFame(sim, fameWorth(h) * worth * (worth > 0 ? thrill(p, h) : 1));
      fame += gained;
      spent += h.purse * mugs;
      h.purse *= 1 - mugs;
      recordOutcome(sim, false);
      count(sim, 'survivors');
      count(sim, `survivors.${h.cls}`);
      rememberVisit(sim, p, h, stars, gained);
    }
    if (left === 'out') p.earned += earn(sim, 'Souvenirs', spent);
    writeReview(sim, p, pick(sim.s, 'text', out), verdict);
    if (fame !== 0) emit(sim, { t: 'fame', n: fame, floor: p.floor, cell: p.cell });
    if (p.kind === 'inspector') {
      count(sim, 'inspected');
      const bonus = addFame(sim, run.fame * 0.04);
      fame += bonus;
      log(sim, 'event', `${out[0]!.name} found eleven violations and gave you a pass. “Very authentic.”`, { fame: bonus });
    }
  }

  if (p.kind !== 'legend' || guests.length > 0) {
    const quips = RESULT_QUIPS[out.length === 0 ? 'wipe' : how === 'fled' ? 'fled' : 'out'];
    log(sim, 'raid', `${partyName(p)}. ${pick(sim.s, 'text', quips)}`, {
      gold: p.earned,
      fame,
      where: zoneAt(p.floor).code,
      result: resultLine(p, out.length, how, stars),
    });
  }
  emit(sim, { t: 'leave', party: p.id, how });
  if (p.kind === 'legend') legendFinish(sim, p, how);
}
