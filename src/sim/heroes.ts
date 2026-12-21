import { B, HEROES, heroDef, itemDef } from '../data';
import type { HeroDef, Skills } from '../data/types';
import { EPITHETS, FIRST_NAMES } from '../data/flavour';
import { newId } from './core';
import { gearPower } from './gear';
import { mod } from './mods';
import { pick, range } from './rng';
import type { Gear, Hero, Line, Regular, Sim } from './types';

/** Level of the strongest heroes your fame attracts. */
export function guildLevel(sim: Sim, lines?: Line[]): number {
  const fame = sim.s.run.fame;
  const base = 1 + B.guildScale * Math.log2(1 + fame / B.guildFame);
  lines?.push({ label: `From ${Math.round(fame)} fame`, op: '=', value: base });
  return mod(sim, 'heroLevel', base, lines);
}

export const typicalPurse = (level: number): number => B.purseBase * B.wealthGrowth ** (level - 1);

export const heroUnlocked = (sim: Sim, def: HeroDef): boolean => !def.perk || (sim.s.meta.perks[def.perk] ?? 0) > 0;

export const availableClasses = (sim: Sim): HeroDef[] => HEROES.filter((def) => heroUnlocked(sim, def));

export const heroName = (sim: Sim): string => `${pick(sim.s, 'text', FIRST_NAMES)} ${pick(sim.s, 'text', EPITHETS)}`;

// ---------------------------------------------------------------------------------------------
// Skills with gear included, cached because fights look them up constantly
// ---------------------------------------------------------------------------------------------

const skillCache = new WeakMap<Hero, Required<Omit<Skills, 'firstStrike'>> & { firstStrike: boolean; nerve: number; interval: number; front: boolean }>();

export function skillsOf(h: Hero) {
  let k = skillCache.get(h);
  if (!k) {
    const def = heroDef(h.cls);
    const own = def.skills;
    const charm = h.trinket ? itemDef(h.trinket.item) : null;
    const extra = charm?.skills ?? {};
    const sum = (key: keyof Omit<Skills, 'firstStrike'>): number => (own[key] ?? 0) + (extra[key] ?? 0);
    k = {
      cleave: sum('cleave'),
      crit: sum('crit'),
      dodge: Math.min(0.6, sum('dodge')),
      guard: Math.min(0.6, sum('guard')),
      lifesteal: sum('lifesteal'),
      poison: sum('poison'),
      slow: sum('slow'),
      fear: sum('fear'),
      thorns: sum('thorns'),
      rage: sum('rage'),
      heal: sum('heal'),
      aura: sum('aura'),
      firstStrike: own.firstStrike ?? false,
      nerve: def.nerve === 0 ? 0 : def.nerve + (charm?.nerve ?? 0),
      interval: def.interval,
      front: def.front,
    };
    skillCache.set(h, k);
  }
  return k;
}

const bonus = (g: Gear | null, key: 'atk' | 'hp'): number => (g ? (itemDef(g.item)[key] ?? 0) * gearPower(g) : 0);

/** Recomputes a hero's numbers after a level or a purchase. */
export function refreshHero(h: Hero): void {
  const def = heroDef(h.cls);
  const growth = B.powerGrowth ** (h.level - 1) * (h.cls === 'legend' ? B.legendPower : 1);
  const before = h.maxHp;
  h.maxHp = def.hp * growth * (1 + bonus(h.armor, 'hp'));
  h.atk = def.atk * growth * (1 + bonus(h.weapon, 'atk'));
  h.hp = Math.min(h.maxHp, h.hp + (h.maxHp - before));
  skillCache.delete(h);
}

export interface HeroOptions {
  name?: string;
  regular?: Regular;
  wealth?: number;
}

export function makeHero(sim: Sim, cls: string, level: number, opts: HeroOptions = {}): Hero {
  const def = heroDef(cls);
  const lvl = Math.max(1, Math.round(level));
  const purse =
    typicalPurse(lvl) * def.wealth * range(sim.s, 'spawn', B.purseSpread[0], B.purseSpread[1]) * (opts.wealth ?? 1) * mod(sim, 'heroWealth', 1);
  const r = opts.regular;
  const h: Hero = {
    id: newId(sim),
    name: r?.name ?? opts.name ?? heroName(sim),
    cls,
    level: lvl,
    hp: 0,
    maxHp: 0,
    atk: 0,
    purse,
    alive: true,
    next: 0,
    low: 1,
    dot: 0,
    dotN: 0,
    // Regulars turn up in whatever they bought last time.
    weapon: r?.weapon ?? null,
    armor: r?.armor ?? null,
    trinket: r?.trinket ?? null,
    potions: [],
    pole: false,
    smoke: false,
    insured: false,
    regular: r?.id ?? 0,
  };
  refreshHero(h);
  h.hp = h.maxHp;
  return h;
}

/** Combat worth of a hero, used for matching and for the Legend's progress estimate. */
export const heroPower = (h: Hero): number => Math.sqrt(h.maxHp * h.atk);
