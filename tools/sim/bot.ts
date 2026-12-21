/**
 * A player who never gets bored. It only acts through `dispatch`, like the interface, at about one
 * action every second and a half of real time, and only knows what the screen shows.
 */
import { B, FIXTURES, ITEMS, PERKS, UPGRADES, eventDef, fixtureDef, zoneAt } from '../../src/data';
import type { FixtureDef } from '../../src/data/types';
import { type Action, dispatch, nextFloor, upgradePrice, whyNotPermit } from '../../src/sim/actions';
import { stat } from '../../src/sim/core';
import { buzz, queueCap } from '../../src/sim/economy';
import { NEAR, distances, entranceOf, exitOf } from '../../src/sim/grid';
import { choiceCost } from '../../src/sim/letters';
import { perkCost, whyNotPerk } from '../../src/sim/prestige';
import { upgradeOpen } from '../../src/sim/progress';
import { buildCost, digCost, fixtureAvailable, hasPile, maxRoomLevel, rearmCost, upgradeCost, whyNotBuild, whyNotDig } from '../../src/sim/rooms';
import { isPaper, itemAvailable, stockCap } from '../../src/sim/shop';
import { onDuty } from '../../src/sim/staff';
import { step } from '../../src/sim/step';
import { asTenant, levelCap, moodTarget, needMet, needsOf } from '../../src/sim/tenants';
import type { Sim } from '../../src/sim/types';

export type Strategy = 'balanced' | 'killer' | 'pacifist' | 'waster';

/** Amenities, in the order the bot adds them. */
const AMENITIES = ['sign', 'fountain', 'photo', 'breakroom', 'vending', 'statue'];
/** Permits that make the place deadlier. */
const LETHAL = ['sharpen', 'claws', 'protein', 'overkill', 'springs', 'rugs'];

/** How much the bot likes each permit. Higher is bought sooner, for the same price. */
const PERMIT_TASTE: Record<string, number> = {
  occupancy: 4, doorman: 5, janitor: 4, technician: 3.5, clerk: 3, baiter: 2.5, secretary: 1.5, agent: 1.5, foreman: 1.5, coffee: 1.2,
  sharpen: 1.6, protein: 1.4, claws: 1.4, deposits: 1.7, flyers: 1.8, crier: 1.8, brand: 2, group: 1.3, reviews: 1, thrill: 1.1, vip: 1.1,
  rope: 1.2, walls: 1, shovels: 0.6, lift: 1.2, permits: 1.6, rates: 0.9, spares: 0.9, sparkle: 0.8, rugs: 0.6, springs: 1.3, showmanship: 0.8,
  overkill: 1.4, noticeboard: 0.8, firstaid: 0.8, gym: 1, baskets: 1, soundproof: 0.6, screening: 1.2, watch: 1, patter: 1.2, shelves: 0.9,
  haggle: 0.8, polish: 0.6, catalogue2: 3, catalogue3: 3, catalogue4: 3, catalogue5: 3, catalogue6: 3, giftshop: 1.2, insurance: 1.5,
  antiques: 0.8, overtime: 0.3,
};

const PERK_ORDER = [
  'timeshare', 'oldmoney', 'goodbones', 'inheritance', 'staffed', 'namerec', 'reputation', 'secrets', 'hr', 'oldmoney', 'masonry', 'charters',
  'exotic', 'speedrunners', 'waterfront', 'freehold', 'legal', 'nightporter', 'sitting', 'heirlooms',
];

export interface Mark {
  real: number;
  game: number;
  gold: number;
  rate: number;
  fame: number;
  floors: number;
  buzz: number;
  kills: number;
  survivors: number;
  kevin: number;
  depth: number;
  tenants: number;
  permits: number;
}

export class Bot {
  real = 0;
  actions = 0;
  /** Real seconds at which things happened. */
  purchases: number[] = [];
  unlocks: { real: number; key: string }[] = [];
  floors: number[] = [];
  /** Real seconds since its run began at which each floor opened, by run. */
  floorsByRun: number[][] = [];
  runStarts: number[] = [0];
  runEnds: { real: number; run: number; deeds: number; how: string }[] = [];
  marks: Mark[] = [];
  private seen = new Set<string>();
  private traffic: number[] = [1];
  private nextTune = 0;
  private nextMark = 0;
  private queueSamples = 0;
  private queueFull = 0;
  private rand: () => number;

  constructor(
    readonly sim: Sim,
    readonly strategy: Strategy,
    seed = 1,
  ) {
    let a = seed * 2654435761;
    this.rand = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (const key of Object.keys(sim.s.run.unlocked)) this.seen.add(key);
  }

  /** Average game speed: a person at 2x still drops back to 1x to watch the good bits. */
  speed(): number {
    const u = this.sim.s.run.unlocked;
    if (u['speed.4'] !== undefined) return 2.33;
    if (u['speed.2'] !== undefined) return 1.5;
    return 1;
  }

  /** Plays until `stop` says so or `maxReal` seconds have passed. */
  play(maxReal: number, stop: (bot: Bot) => boolean = () => false): void {
    const end = this.real + maxReal;
    while (this.real < end && !stop(this)) this.turn();
  }

  turn(): void {
    const dt = 1.5;
    step(this.sim, Math.round(dt * this.speed() * B.TPS));
    // Where the customers are going, as a slow average: that's where the money should go too.
    for (const e of this.sim.out) {
      if (e.t !== 'enter') continue;
      const p = this.sim.s.run.parties.find((x) => x.id === e.party);
      if (!p || p.kind === 'legend') continue;
      for (let i = 0; i < this.traffic.length; i++) this.traffic[i]! *= 0.93;
      while (this.traffic.length <= p.floor) this.traffic.push(0);
      this.traffic[p.floor]! += 0.07;
    }
    this.sim.out.length = 0;
    this.real += dt;
    this.notice();
    if (this.act()) this.actions++;
  }

  private notice(): void {
    const run = this.sim.s.run;
    for (const key of Object.keys(run.unlocked)) {
      if (this.seen.has(key)) continue;
      this.seen.add(key);
      this.unlocks.push({ real: this.real, key });
    }
    while (this.floors.length + 1 < run.floors.length) this.floors.push(this.real);
    const mine = (this.floorsByRun[run.n - 1] ??= []);
    while (mine.length + 1 < run.floors.length) mine.push(this.real - this.runStarts[run.n - 1]!);
    if (this.runStarts.length < run.n) this.runStarts.push(this.real);
    this.queueSamples++;
    if (run.queue.length >= queueCap(this.sim)) this.queueFull++;
    if (this.real >= this.nextMark) {
      this.nextMark += 300;
      const b = buzz(this.sim);
      this.marks.push({
        real: this.real, game: (this.sim.s.tick - run.startedAt) / B.TPS, gold: run.gold, rate: run.ledger.rate, fame: run.fame,
        floors: run.floors.length, buzz: b.share, kills: stat(this.sim.s, 'kills'), survivors: stat(this.sim.s, 'survivors'),
        kevin: run.legend.level, depth: run.legend.best, tenants: run.tenants.length, permits: stat(this.sim.s, 'upgrades'),
      });
    }
  }

  private do(a: Action): boolean {
    const r = dispatch(this.sim, a);
    if (r.ok && (a.do === 'build' || a.do === 'permit' || a.do === 'upgrade' || a.do === 'dig' || a.do === 'openFloor')) this.purchases.push(this.real);
    return r.ok;
  }

  private act(): boolean {
    const { run, meta } = this.sim.s;
    if (meta.between) return this.newRun();
    if (run.legend.atDoor) {
      const before = meta.deeds;
      const ok = this.do({ do: 'evicted' });
      if (ok) this.runEnds.push({ real: this.real, run: run.n, deeds: meta.deeds - before, how: 'evicted' });
      return ok;
    }
    if (this.strategy === 'waster') return this.waste();
    return (
      this.letter() || this.gates() || this.collect() || this.rearm() || this.refill() || this.restock() || this.paperwork() || this.hire() ||
      this.tune() || this.invest()
    );
  }

  // -------------------------------------------------------------------------------------------
  // Chores
  // -------------------------------------------------------------------------------------------

  private letter(): boolean {
    const run = this.sim.s.run;
    if (!run.event) return false;
    const e = eventDef(run.event.id);
    // Take the first option it can comfortably afford.
    const pick = e.choices.findIndex((c) => choiceCost(this.sim, c) <= run.gold * 0.4 && (c.costFavours ?? 0) <= run.favours);
    return this.do({ do: 'answer', choice: pick >= 0 ? pick : e.fallback });
  }

  private gates(): boolean {
    if (onDuty(this.sim, 'gates') || this.sim.s.run.queue.length === 0) return false;
    return this.do({ do: 'gates' });
  }

  private collect(): boolean {
    if (onDuty(this.sim, 'collect')) return false;
    return this.sim.s.run.floors.some((f) => f.rooms.some(hasPile)) && this.do({ do: 'collectAll' });
  }

  private rearm(): boolean {
    if (onDuty(this.sim, 'rearm')) return false;
    const run = this.sim.s.run;
    const due = run.floors.some((f, i) => f.rooms.some((r, c) => r.on && r.fix !== '' && r.charges === 0 && fixtureDef(r.fix).trap && rearmCost(this.sim, i, c) <= run.gold * 0.5));
    return due && this.do({ do: 'rearmAll' });
  }

  private refill(): boolean {
    if (onDuty(this.sim, 'bait')) return false;
    const run = this.sim.s.run;
    const due = run.floors.some((f) => f.rooms.some((r) => r.on && r.fix !== '' && fixtureDef(r.fix).kind === 'bait' && !r.full));
    // Treasure in a safe dungeon walks out of the door. Only worth it when people are dying on it.
    const worth = this.mood() >= 0 || this.strategy === 'pacifist';
    return due && worth && run.gold > 40 + run.ledger.rate && this.do({ do: 'refillAll' });
  }

  private restock(): boolean {
    if (onDuty(this.sim, 'restock')) return false;
    const shop = this.sim.s.run.shop;
    const low = ITEMS.some((i) => (shop.target[i.id] ?? 0) > 0 && (shop.stock[i.id] ?? 0) < (shop.target[i.id] ?? 0) * 0.5);
    return low && this.do({ do: 'restockAll' });
  }

  private paperwork(): boolean {
    const run = this.sim.s.run;
    if (onDuty(this.sim, 'contracts')) return false;
    const done = run.contracts.find((c) => c.state === 'done');
    if (done) return this.do({ do: 'claim', contract: done.id });
    const offer = run.contracts.find((c) => c.state === 'offer');
    if (offer && run.contracts.filter((c) => c.state === 'active').length < 2) return this.do({ do: 'accept', contract: offer.id });
    return false;
  }

  private hire(): boolean {
    if (this.strategy === 'pacifist') return false;
    const sim = this.sim;
    const run = sim.s.run;
    if (run.applicants.length === 0) return false;
    let best: { a: number; f: number; c: number; score: number } | null = null;
    run.floors.forEach((floor, f) =>
      floor.rooms.forEach((room, c) => {
        if (room.fix !== 'lair' || room.tenant > 0) return;
        for (const a of run.applicants) {
          const t = asTenant(sim, a, f, c);
          const mood = moodTarget(sim, t);
          // A tenant from upstairs is no use to people who are used to worse.
          const fit = t.level - zoneAt(floor.zone).baseLevel;
          const score = mood + fit * 8 + a.rent * 40;
          if (mood >= 45 && fit >= -1 && (!best || score > best.score)) best = { a: a.id, f, c, score };
        }
      }),
    );
    const b = best as { a: number; f: number; c: number } | null;
    return b !== null && this.do({ do: 'hire', applicant: b.a, floor: b.f, cell: b.c });
  }

  // -------------------------------------------------------------------------------------------
  // Settings: prices, stock, traps on or off
  // -------------------------------------------------------------------------------------------

  /** -1 wants more danger, 1 wants less. */
  private mood(): number {
    if (this.strategy === 'killer') return -1;
    if (this.strategy === 'pacifist') return 1;
    const b = buzz(this.sim);
    if (!b.known) return 0;
    if (b.share < b.lo + 0.03) return -1;
    if (b.share > b.hi - 0.03) return 1;
    return 0;
  }

  private tune(): boolean {
    if (this.real < this.nextTune) return false;
    this.nextTune = this.real + 30;
    const sim = this.sim;
    const run = sim.s.run;
    const mood = this.mood();
    const b = buzz(sim);

    // Prices follow the queue.
    const full = this.queueFull / Math.max(1, this.queueSamples);
    this.queueFull = 0;
    this.queueSamples = 0;
    const steps = B.feeSteps;
    const i = steps.indexOf(run.fee);
    if (full > 0.5 && i < steps.length - 1) dispatch(sim, { do: 'fee', value: steps[i + 1]! });
    else if (full < 0.05 && i > 2) dispatch(sim, { do: 'fee', value: steps[i - 1]! });

    // Stock what sells: the best two tiers of gear, and potions when it's getting deadly.
    const cap = stockCap(sim);
    const top = ITEMS.filter((x) => x.kind !== 'consumable' && itemAvailable(sim, x)).reduce((n, x) => Math.max(n, x.tier), 1);
    for (const item of ITEMS) {
      if (!itemAvailable(sim, item) || isPaper(item)) continue;
      let want = 0;
      if (item.kind === 'consumable') want = item.heal !== undefined ? (mood > 0 || this.strategy === 'pacifist' ? cap : mood < 0 ? 0 : Math.ceil(cap / 2)) : 2;
      else if (item.tier >= top - 1) want = Math.min(cap, 4);
      if (this.strategy === 'killer' && item.heal !== undefined) want = 0;
      if ((run.shop.target[item.id] ?? 0) !== want) dispatch(sim, { do: 'target', item: item.id, n: want });
    }

    // Switch the nastiest trap off when it's a bloodbath, and back on when it isn't.
    if (this.strategy === 'balanced' && b.known) {
      if (b.share > b.hi + 0.08) this.toggleTrap(true);
      else if (b.share < (b.lo + b.hi) / 2) this.toggleTrap(false);
    }
    if (this.strategy === 'pacifist') this.toggleTrap(true);
    return true;
  }

  private toggleTrap(off: boolean): void {
    const run = this.sim.s.run;
    for (let f = run.floors.length - 1; f >= 0; f--) {
      const rooms = run.floors[f]!.rooms;
      const c = rooms.findIndex((r) => r.fix !== '' && fixtureDef(r.fix).kind === 'trap' && r.on === off);
      if (c >= 0) {
        dispatch(this.sim, { do: 'toggle', floor: f, cell: c });
        return;
      }
    }
  }

  // -------------------------------------------------------------------------------------------
  // Spending
  // -------------------------------------------------------------------------------------------

  /** The best trap available on a floor, for the money. */
  private bestTrap(floor: number): FixtureDef | null {
    const zone = this.sim.s.run.floors[floor]!.zone;
    let best: FixtureDef | null = null;
    let top = 0;
    for (const f of FIXTURES) {
      if (f.kind !== 'trap' || f.zone > zone || !fixtureAvailable(this.sim, f) || f.trap!.loop) continue;
      const t = f.trap!;
      const punch = t.damage * (t.target === 'all' ? 2.2 : t.target === 'random' ? (t.hits ?? 1) * 0.9 : 1) * (1 + (t.poison ?? 0)) * (1 + (t.hold ?? 0) * 0.2);
      // Newer traps are scaled for deeper floors, so compare them at this floor's prices.
      const value = (punch * Math.min(3, t.charges)) / f.cost;
      if (value > top) {
        top = value;
        best = f;
      }
    }
    return best;
  }

  /** Cells in the order the bot fills them: the shop by the lift, everything else near the path. */
  private freeCells(floor: number, def: FixtureDef, near?: number): number[] {
    const f = this.sim.s.run.floors[floor]!;
    const fromIn = distances(f, entranceOf(f.zone));
    const fromOut = distances(f, exitOf(f.zone));
    const cells: number[] = [];
    f.rooms.forEach((_, c) => {
      if (whyNotBuild(this.sim, floor, c, def.id) === '' && (near === undefined || NEAR[near]!.includes(c))) cells.push(c);
    });
    const detour = (c: number): number => fromIn[c]! + fromOut[c]!;
    // Amenities go off the main path, where they don't take up a good spot.
    const side = def.kind === 'amenity' && def.amenity?.gives === undefined ? -1 : 1;
    return cells.sort((a, b) => (def.kind === 'shop' ? fromIn[a]! - fromIn[b]! : side * (detour(a) - detour(b)) || fromIn[a]! - fromIn[b]!));
  }

  private digSpot(floor: number): number {
    const f = this.sim.s.run.floors[floor]!;
    const fromIn = distances(f, entranceOf(f.zone));
    let best = -1;
    let near = 999;
    f.rooms.forEach((room, c) => {
      if (room.dug || whyNotDig(this.sim, floor, c) !== '') return;
      const d = Math.min(...NEAR[c]!.map((n) => fromIn[n]!));
      if (d < near) {
        near = d;
        best = c;
      }
    });
    return best;
  }

  /**
   * Picks the best buy for the money. Every option is a kind of thing: danger, comfort or growth.
   * When Buzz says the place is too safe, danger is worth more, and so on.
   */
  private invest(): boolean {
    const sim = this.sim;
    const run = sim.s.run;
    const next = nextFloor(sim);
    if (next && next.why === '') return this.do({ do: 'openFloor' });
    const mood = this.mood();
    // Once the fame is there the next floor is the goal: spend only on keeping the balance right.
    const short = next !== null && next.why === 'You can’t afford the digging.';
    const away = short ? (next.cost - run.gold) / Math.max(10, run.ledger.rate) : Infinity;
    const saving = short && away <= 30;
    const budget = saving ? run.gold * (mood === 0 ? 0.03 : 0.15) : run.gold * (run.gold < 200 ? 0.95 : 0.7);
    const weights = {
      kill: mood < 0 ? 3 : mood > 0 ? 0.05 : 1,
      calm: mood > 0 ? 3 : mood < 0 ? 0.05 : 0.35,
      grow: 1.2,
    };
    if (this.strategy === 'killer') Object.assign(weights, { kill: 3, calm: 0 });
    if (this.strategy === 'pacifist') Object.assign(weights, { kill: 0, calm: 2 });
    type Kind = keyof typeof weights;
    const options: { score: number; cost: number; action: Action }[] = [];
    const reach = run.gold + Math.max(20, run.ledger.rate) * 6;
    const add = (kind: Kind, value: number, cost: number, action: Action): void => {
      if (cost > 0 && cost <= reach && weights[kind] > 0 && value > 0) options.push({ score: (weights[kind] * value) / cost, cost, action });
    };
    const byId = (id: string): FixtureDef | undefined => FIXTURES.find((d) => d.id === id);

    run.floors.forEach((f, floor) => {
      const price = zoneAt(f.zone).price * (0.25 + 1.5 * (this.traffic[floor] ?? 0));
      const kinds = new Map<string, number>();
      for (const r of f.rooms) if (r.fix) kinds.set(fixtureDef(r.fix).kind, (kinds.get(fixtureDef(r.fix).kind) ?? 0) + 1);
      const n = (kind: string): number => kinds.get(kind) ?? 0;
      const free = f.rooms.filter((r, c) => r.dug && !r.fix && c !== entranceOf(f.zone) && c !== exitOf(f.zone)).length;
      const place = (kind: Kind, value: number, def: FixtureDef | null | undefined, near?: number): void => {
        if (!def || !fixtureAvailable(sim, def) || def.zone > f.zone) return;
        const cell = this.freeCells(floor, def, near)[0];
        if (cell !== undefined) add(kind, value * price, buildCost(sim, floor, def.id), { do: 'build', floor, cell, fix: def.id });
      };

      // New rooms.
      if (n('shop') === 0) place('grow', 8, byId('shop'));
      if (n('trap') < 7) place('kill', n('trap') < 2 ? 5 : 1.6, this.bestTrap(floor));
      const emptyLair = f.rooms.some((r) => r.fix === 'lair' && r.tenant === 0);
      if (n('lair') < 5 && !emptyLair && run.applicants.length > 0) place('kill', n('lair') === 0 ? 5 : 1.8, byId('lair'));
      if (n('bait') < 2) place('grow', n('bait') === 0 ? 1.6 : 0.7, byId(f.zone >= 1 && n('bait') === 1 ? 'idol' : 'chest'));
      for (const id of AMENITIES) {
        if (f.rooms.some((r) => r.fix === id)) continue;
        place('calm', id === 'fountain' ? 2 : 1.2, byId(id));
        break;
      }
      // Tenants who want something a fixture next door could give them.
      for (const t of run.tenants) {
        if (t.floor !== floor) continue;
        for (const need of needsOf(t)) {
          if (needMet(sim, floor, t.cell, need.id)) continue;
          const giver = FIXTURES.find((d) => d.amenity?.gives === need.id);
          if (giver) place('grow', 0.08 * need.weight, giver, t.cell);
        }
      }
      if (free === 0) {
        const spot = this.digSpot(floor);
        if (spot >= 0) add(mood < 0 ? 'kill' : 'grow', 1.5 * price, digCost(sim, floor), { do: 'dig', floor, cell: spot });
      }

      // Renovations.
      f.rooms.forEach((room, cell) => {
        if (!room.fix || room.lvl >= maxRoomLevel(sim)) return;
        const def = fixtureDef(room.fix);
        const cost = upgradeCost(sim, floor, cell);
        const act: Action = { do: 'upgrade', floor, cell };
        if (def.kind === 'trap') add('kill', 1.4 * price, cost, act);
        else if (def.kind === 'lair') {
          const t = sim.tenants.get(room.tenant);
          if (t && t.level >= levelCap(sim, floor, room) - 1) add('kill', 1.8 * price, cost, act);
        } else if (def.kind === 'shop') {
          if (room.lvl < 4) add('grow', 2 * price, cost, act);
        } else if (def.kind === 'bait') add('grow', 0.4 * price, cost, act);
        else if (def.amenity?.gives === undefined) add('calm', 0.5 * price, cost, act);
      });
    });

    for (const u of UPGRADES) {
      if (!upgradeOpen(sim, u) || whyNotPermit(sim, u.id) !== '') continue;
      const lethal = LETHAL.includes(u.id);
      if (u.id === 'occupancy' && run.queue.length < 2) continue;
      // Permits pay off everywhere at once, so they're priced against the deepest floor.
      add(lethal ? 'kill' : 'grow', (PERMIT_TASTE[u.id] ?? 1) * 2.5 * zoneAt(run.floors.length - 1).price, upgradePrice(sim, u.id), { do: 'permit', id: u.id });
    }

    if (options.length === 0) return false;
    options.sort((a, b) => b.score - a.score);
    // Buy the best thing, or something nearly as good, or wait until the best thing is affordable.
    const top = options[0]!.score;
    const buy = options.find((o) => o.cost <= budget && o.score >= top * 0.55);
    return buy !== undefined && this.do(buy.action);
  }

  // -------------------------------------------------------------------------------------------
  // Between runs, and the bot that throws money away
  // -------------------------------------------------------------------------------------------

  private newRun(): boolean {
    const sim = this.sim;
    for (const id of PERK_ORDER) if (whyNotPerk(sim, id) === '') return dispatch(sim, { do: 'perk', id }).ok;
    // Then whatever's cheapest.
    const left = PERKS.filter((p) => whyNotPerk(sim, p.id) === '').sort((a, b) => perkCost(sim, a.id) - perkCost(sim, b.id))[0];
    if (left) return dispatch(sim, { do: 'perk', id: left.id }).ok;
    return dispatch(sim, { do: 'charter', id: 'standard', name: '' }).ok;
  }

  /** Clicks things at random. Used to prove nothing can leave you stuck. */
  private waste(): boolean {
    const sim = this.sim;
    const run = sim.s.run;
    const r = this.rand;
    const floor = Math.floor(r() * run.floors.length);
    const cell = Math.floor(r() * B.W * B.H);
    const fix = FIXTURES[Math.floor(r() * FIXTURES.length)]!.id;
    const item = ITEMS[Math.floor(r() * ITEMS.length)]!.id;
    const options: Action[] = [
      { do: 'dig', floor, cell },
      { do: 'build', floor, cell, fix },
      { do: 'sell', floor, cell },
      { do: 'upgrade', floor, cell },
      { do: 'toggle', floor, cell },
      { do: 'rearmAll' },
      { do: 'refillAll' },
      { do: 'restock', item, n: 50 },
      { do: 'fee', value: B.feeSteps[Math.floor(r() * B.feeSteps.length)]! },
      { do: 'markup', kind: 'weapon', value: B.markupSteps[Math.floor(r() * B.markupSteps.length)]! },
      { do: 'permit', id: UPGRADES[Math.floor(r() * UPGRADES.length)]!.id },
      { do: 'reroll', favour: false },
      { do: 'autoGates', on: r() < 0.5 },
    ];
    if (run.tenants.length > 0) options.push({ do: 'evict', tenant: run.tenants[Math.floor(r() * run.tenants.length)]!.id });
    if (run.event) options.push({ do: 'answer', choice: Math.floor(r() * 3) });
    if (run.queue.length > 0 && r() < 0.3) options.push({ do: 'gates' });
    return dispatch(sim, options[Math.floor(r() * options.length)]!).ok;
  }
}
