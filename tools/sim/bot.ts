/**
 * A player who plays sensibly but not perfectly: pours whatever is idle, buys whatever pays for itself
 * fastest, and saves up for managers. Used to check pacing, not to find the best strategy.
 */
import { BUSINESSES, B, CLERK, LAYERS, MARSHAL, PERKS, REGIONS, rivalDef } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { costOf, freeMight, isOpen, managed, might, owned, payout, cycleSeconds, rateOf, nextMilestone } from '../../src/sim/business';
import { newGame } from '../../src/sim/create';
import { refreshMods } from '../../src/sim/mods';
import { openUpgrades } from '../../src/sim/progress';
import { questSlots, trapCost } from '../../src/sim/quests';
import { stewardReady } from '../../src/sim/steward';
import { feeOf, holdingOut, holds, priceOf, reachable, rivalsOpen, snub } from '../../src/sim/rivals';
import { abdicate, buyPerk, canAbdicate, crownsFor } from '../../src/sim/prestige';
import { step } from '../../src/sim/step';
import { counterTo, likelyStance, marchCost, odds, warOpen } from '../../src/sim/war';
import type { Quest, Sim } from '../../src/sim/types';

export interface Event {
  at: number;
  what: string;
}

export interface Report {
  events: Event[];
  /** Income and total earnings, once a minute. */
  samples: { at: number; rate: number; earned: number; might: number; renown: number; regions: number }[];
  /** Longest wait between two purchases, in seconds, in the first `window` seconds. */
  longestGap: number;
  gapAt: number;
  purchases: number;
  /** Each reign given up: when, how long it was, and where it got to. */
  reigns: { at: number; minutes: number; regions: number; crowns: number; total: number }[];
  sim: Sim;
}

/**
 * How the bot fills the noticeboard: contracts on the best floors while it has the Might, and one
 * public quest for as long as there are still slots to earn with Renown.
 */
function allocation(sim: Sim): Record<string, Quest> {
  const kept = sim.s.run.quests;
  sim.s.run.quests = {};
  const floors = BUSINESSES.filter((b) => b.floor && owned(sim, b.id) > 0).sort((a, b) => payout(sim, b) / cycleSeconds(sim, b) - payout(sim, a) / cycleSeconds(sim, a));
  sim.s.run.quests = kept;
  let slots = questSlots(sim);
  // Whoever is hurt or out on a campaign can’t take a contract.
  let spare = might(sim) - sim.s.run.wounded - (sim.s.run.war?.might ?? 0);
  const out: Record<string, Quest> = {};
  // The Night Market only deals with the well known.
  const famous = rivalDef('night').needs as { renown: number };
  const wantsRenown = slots < 1 + B.questSlots.length || (rivalsOpen(sim) && sim.s.run.renown < famous.renown);
  if (wantsRenown && floors.length > 0) {
    const pick = slots > 1 ? floors.pop()! : floors.shift()!;
    out[pick.id] = { kind: 'public', bounty: 'fair' };
    slots--;
  }
  for (const b of floors) {
    if (slots <= 0) break;
    const contract = spare >= b.floor!.might;
    if (contract) spare -= b.floor!.might;
    out[b.id] = { kind: contract ? 'contract' : 'public', bounty: 'stingy' };
    slots--;
  }
  return out;
}

/** Gold a second the bot expects, counting idle bars it keeps pouring and quests it keeps posting. */
function income(sim: Sim): number {
  const kept = sim.s.run.quests;
  sim.s.run.quests = allocation(sim);
  let total = 0;
  for (const b of BUSINESSES) {
    if (owned(sim, b.id) === 0 || (b.floor && !sim.s.run.quests[b.id])) continue;
    // By hand, a bar pays once a cycle but never more than once a second.
    total += managed(sim, b.id) ? rateOf(sim, b) : payout(sim, b) / Math.max(1, cycleSeconds(sim, b));
  }
  sim.s.run.quests = kept;
  return total;
}

/** Posts and recalls until the board matches the plan. */
function mindTheBoard(sim: Sim): void {
  const plan = allocation(sim);
  for (const [id, quest] of Object.entries(sim.s.run.quests)) if (plan[id]?.kind !== quest.kind) dispatch(sim, { do: 'recall', floor: id });
  for (const [id, quest] of Object.entries(plan)) if (!sim.s.run.quests[id]) dispatch(sim, { do: 'quest', floor: id, ...quest });
}

type Choice = { cost: number; wait: number; value: number; buy: () => boolean; label?: string; /** Not worth saving for: only on offer with the gold in hand. */ cash: boolean };

/** What income would be if something changed, without keeping the change. */
function gainFrom(sim: Sim, change: () => () => void): number {
  const before = income(sim);
  const undo = change();
  refreshMods(sim);
  const after = income(sim);
  undo();
  refreshMods(sim);
  return Math.max(0, after - before);
}

/** Everything `weigh` looks at apart from gold. While this is the same, so are its answers. */
function situation(sim: Sim): string {
  const { run, meta } = sim.s;
  const fought = Object.entries(run.stats).filter(([k]) => k.startsWith('fought.'));
  return JSON.stringify([
    run.n, run.owned, run.managers, run.upgrades, run.stewards, run.renown, Math.min(run.gear, B.gearMax), run.quests, run.traps, run.clerk,
    run.regions, run.willing, run.priceWar?.region, run.war?.region, run.war?.might, run.wounded, run.marshal, Object.keys(run.unlocked).length,
    fought, meta.crowns, meta.perks.length, meta.achievements.length,
  ]);
}

const weighed = new WeakMap<Sim, { key: string; perSecond: number; list: Choice[] }>();

/** What's on offer. Weighing it all up is slow, so it's only done again when something has changed. */
function choices(sim: Sim): Choice[] {
  const key = situation(sim);
  let known = weighed.get(sim);
  if (known?.key !== key) {
    const perSecond = Math.max(0.5, income(sim));
    known = { key, perSecond, list: weigh(sim, perSecond) };
    weighed.set(sim, known);
  }
  for (const c of known.list) c.wait = Math.max(0, c.cost - sim.s.run.gold) / known.perSecond;
  return known.list.filter((c) => !c.cash || c.cost <= sim.s.run.gold);
}

function weigh(sim: Sim, perSecond: number): Choice[] {
  const out: Choice[] = [];
  const wait = (cost: number): number => Math.max(0, cost - sim.s.run.gold) / perSecond;
  const add = (cost: number, value: number, buy: () => boolean, label?: string, cash = false): void => {
    out.push({ cost, wait: wait(cost), value, buy, label, cash });
  };
  const run = sim.s.run;
  const withOwned = (id: string, n: number) => (): (() => void) => {
    const have = owned(sim, id);
    run.owned[id] = have + n;
    return () => {
      run.owned[id] = have;
    };
  };
  for (const b of BUSINESSES) {
    if (!isOpen(sim, b.id)) continue;
    const have = owned(sim, b.id);
    add(costOf(sim, b.id, 1), gainFrom(sim, withOwned(b.id, 1)), () => dispatch(sim, { do: 'buy', biz: b.id, mode: 1 }).ok, have === 0 ? `First ${b.name}` : undefined);
    const toMark = nextMilestone(have) - have;
    if (toMark > 1) add(costOf(sim, b.id, toMark), gainFrom(sim, withOwned(b.id, toMark)), () => dispatch(sim, { do: 'buy', biz: b.id, mode: 'next' }).ok, undefined, true);
    const boss = b.manager;
    if (boss && !managed(sim, b.id) && have > 0) {
      // A manager is worth the bar it frees up: more the longer the game has gone on.
      add(boss.cost, rateOf(sim, b) * 1.5 + boss.cost / 150, () => dispatch(sim, { do: 'hire', biz: b.id }).ok, `Hired ${boss.name}`);
    }
    if (b.floor && have > 0) {
      const trapped = (): (() => void) => {
        const level = run.traps[b.id] ?? 0;
        run.traps[b.id] = level + 1;
        return () => {
          run.traps[b.id] = level;
        };
      };
      add(trapCost(sim, b), gainFrom(sim, trapped), () => dispatch(sim, { do: 'trap', floor: b.id }).ok);
    }
  }
  for (const l of LAYERS) {
    const who = l.steward;
    if (!who || run.stewards[l.id] !== undefined || !stewardReady(sim, l.id)) continue;
    // Worth it for the clicking it saves.
    add(who.cost, who.cost / 120, () => dispatch(sim, { do: 'steward', layer: l.id }).ok, `Hired ${who.name}`);
  }
  if (!run.clerk && Object.keys(run.quests).length > 0) add(CLERK.cost, CLERK.cost / 90, () => dispatch(sim, { do: 'clerk' }).ok, `Hired ${CLERK.name}`);
  if (rivalsOpen(sim)) {
    for (const r of REGIONS) {
      if (holds(sim, r.id) || !reachable(sim, r.id) || snub(sim, r.owner)) continue;
      const war = holdingOut(sim, r.id);
      if (war && run.priceWar) continue;
      const taken = (): (() => void) => {
        run.regions.push(r.id);
        return () => void run.regions.pop();
      };
      const price = priceOf(sim, r.id) + (war ? feeOf(sim, r.id) : 0);
      add(price, gainFrom(sim, taken), () => dispatch(sim, { do: war ? 'pricewar' : 'buyout', region: r.id }).ok, war ? undefined : `Bought ${r.name}`);
    }
  }
  if (warOpen(sim)) {
    if (!run.marshal) add(MARSHAL.cost, MARSHAL.cost / 120, () => dispatch(sim, { do: 'marshal' }).ok, `Hired ${MARSHAL.name}`);
    if (!run.war) {
      // Everyone fit, called in from their contracts if need be.
      const fit = Math.floor(might(sim) - run.wounded);
      for (const r of REGIONS) {
        if (holds(sim, r.id) || !reachable(sim, r.id) || run.priceWar?.region === r.id) continue;
        const tactic = counterTo(likelyStance(sim, r.id));
        const p = odds(sim, r.id, fit, tactic);
        if (p < 0.75) continue;
        const taken = (): (() => void) => {
          run.regions.push(r.id);
          return () => void run.regions.pop();
        };
        add(
          marchCost(sim, r.id),
          gainFrom(sim, taken) * p,
          () => {
            for (const [id, q] of Object.entries(run.quests)) if (q.kind === 'contract') dispatch(sim, { do: 'recall', floor: id });
            return dispatch(sim, { do: 'attack', region: r.id, might: freeMight(sim), tactic }).ok;
          },
        );
      }
    }
  }
  for (const u of openUpgrades(sim)) {
    const gain = gainFrom(sim, () => {
      run.upgrades.push(u.id);
      return () => void run.upgrades.pop();
    });
    // Tapping harder doesn't show up as income, but anyone would buy it.
    const tapping = u.effects.some((e) => e.stat === 'tap') ? u.cost / 60 : 0;
    const arming = u.layer === 'war' ? u.cost / 100 : 0;
    add(u.cost, gain + tapping + arming, () => dispatch(sim, { do: 'upgrade', id: u.id }).ok, `Upgrade ${u.name}`);
  }
  return out;
}

export function play(seed: number, minutes: number, window = 30 * 60, abdicating = false): Report {
  const sim = newGame(seed);
  sim.live = false;
  const events: Event[] = [];
  const seen = new Set<string>();
  const note = (at: number, what: string): void => {
    if (seen.has(what)) return;
    seen.add(what);
    events.push({ at, what });
  };
  let last = 0;
  let longestGap = 0;
  let gapAt = 0;
  let purchases = 0;
  const samples: Report['samples'] = [];
  /** Everything ever bought, by the player or a steward. */
  const bought = (): number => {
    const r = sim.s.run;
    return Object.values(r.owned).reduce((a, b) => a + b, 0) + r.managers.length + r.upgrades.length + Object.keys(r.stewards).length + Object.values(r.traps).reduce((a, b) => a + b, 0) + Number(r.clerk) + r.regions.length + (r.stats.pricewars ?? 0) + (r.stats.attacks ?? 0);
  };
  let have = bought();
  let lost = 0;
  const reigns: Report['reigns'] = [];
  let reignStart = 0;
  let most = 0;
  let grewAt = 0;
  for (let second = 0; second < minutes * 60; second++) {
    // One tap a second on each idle bar, and a few extra on the first while everything is still by hand.
    for (const b of BUSINESSES) {
      if (b.floor || managed(sim, b.id) || owned(sim, b.id) === 0 || sim.s.run.timers[b.id] !== undefined) continue;
      dispatch(sim, { do: 'tap', biz: b.id });
    }
    const raid = sim.s.run.raid;
    if (raid && raid.stance === null) dispatch(sim, { do: 'defend', tactic: counterTo(likelyStance(sim, raid.region)) });
    mindTheBoard(sim);
    step(sim, B.TPS);
    // Buy the best thing (payback plus the wait for it), for as long as it's affordable.
    for (let i = 0; i < 40; i++) {
      const best = choices(sim).sort((a, b) => a.wait + a.cost / Math.max(1e-9, a.value) - (b.wait + b.cost / Math.max(1e-9, b.value)))[0];
      if (!best || best.cost > sim.s.run.gold || !best.buy()) break;
      purchases++;
      if (best.label) note(second, best.label);
    }
    if (bought() > have) {
      have = bought();
      if (second <= window && second - last > longestGap) {
        longestGap = second - last;
        gapAt = second;
      }
      last = second;
    }
    if (rivalsOpen(sim)) note(second, 'Rivals notice you');
    if (warOpen(sim)) note(second, 'War opens');
    for (const id of sim.s.run.regions) if ((sim.s.run.stats[`fought.${id}`] ?? 0) > 0) note(second, `Conquered ${id}`);
    if ((sim.s.run.stats.raided ?? 0) > lost) {
      lost = sim.s.run.stats.raided!;
      note(second, `Lost a region (${lost})`);
    }
    for (const mark of [1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, 1e13, 1e14, 1e15, 1e16, 1e17, 1e18, 1e20, 1e22, 1e24, 1e26]) if (sim.s.run.earned >= mark) note(second, `Earned ${mark}`);
    for (const l of LAYERS) if (stewardReady(sim, l.id)) note(second, `${l.name} runs itself`);
    if (sim.s.meta.crowned !== null) note(second, `Crowned in reign ${sim.s.run.n}`);
    if (sim.s.run.regions.length > most) {
      most = sim.s.run.regions.length;
      grewAt = second;
    }
    // Give it up once the map stops growing, or the reign has dragged on, if it would at least double the Crowns.
    if (abdicating && sim.s.meta.crowned === null && canAbdicate(sim)) {
      const gain = crownsFor(sim.s.run.earned);
      const stalled = second - grewAt > 20 * 60;
      const long = second - reignStart > 3 * 3600;
      if ((stalled || long) && gain >= Math.max(B.crownsToAbdicate, sim.s.meta.crowns)) {
        reigns.push({ at: second, minutes: Math.round((second - reignStart) / 60), regions: sim.s.run.regions.length, crowns: gain, total: sim.s.meta.crowns + gain });
        abdicate(sim);
        // Perks, in the order a sensible player would want them.
        for (const p of PERKS) buyPerk(sim, p.id);
        reignStart = second;
        grewAt = second;
        most = sim.s.run.regions.length;
        have = bought();
      }
    }
    if (second % 60 === 0) samples.push({ at: second, rate: income(sim), earned: sim.s.run.earned, might: might(sim), renown: sim.s.run.renown, regions: sim.s.run.regions.length });
    // Holding the whole map is the end of the game.
    if (abdicating && sim.s.meta.crowned !== null) break;
  }
  return { events, samples, longestGap, gapAt, purchases, reigns, sim };
}
