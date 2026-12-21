import { B, ITEMS, heroDef, itemDef } from '../data';
import type { ItemDef, ItemKind } from '../data/types';
import { clamp, count, emit } from './core';
import { earn, spend } from './economy';
import { gearPower, gearValue, makeGear, restoreCost, scrapValue } from './gear';
import { refreshHero } from './heroes';
import { mod } from './mods';
import { chance } from './rng';
import type { Gear, Hero, Line, Party, Result, Sim } from './types';

const no = (why: string): Result => ({ ok: false, why });

export const itemAvailable = (sim: Sim, item: ItemDef): boolean =>
  sim.s.run.unlocked[`item.${item.id}`] !== undefined && !sim.mods.banItems.includes(item.id);

export const stockCap = (sim: Sim): number => Math.round(mod(sim, 'stockCap', B.stockCap));

export const wholesale = (sim: Sim, item: ItemDef): number => mod(sim, 'wholesale', item.price * B.wholesale);

export function newPrice(sim: Sim, item: ItemDef, lines?: Line[]): number {
  const markup = sim.s.run.shop.markup[item.kind];
  lines?.push({ label: 'Fair price', op: '=', value: item.price, as: 'g' });
  lines?.push({ label: 'Your markup', op: 'x', value: markup });
  return item.price * markup;
}

export const usedPrice = (sim: Sim, g: Gear): number => gearValue(sim, g) * sim.s.run.shop.markup.used;

/** Insurance is priced to the customer, and needs no shelf. */
export const isPaper = (item: ItemDef): boolean => item.insurance !== undefined;
export const paperPrice = (sim: Sim, item: ItemDef, level: number): number => newPrice(sim, item) * B.wealthGrowth ** (level - 1);

/** Chance a hero buys something they want and can afford. */
function keenness(sim: Sim, want: number, markup: number, charm: number): number {
  return clamp(0.3 + 0.4 * want - 0.55 * (markup - 1) + mod(sim, 'sales', 0) + charm, 0.02, 0.97);
}

type Slot = 'weapon' | 'armor' | 'trinket';

const worth = (g: { item: string }, power: number): number => {
  const d = itemDef(g.item);
  const charm = (d.skills?.dodge ?? 0) + (d.skills?.guard ?? 0) + (d.nerve ?? 0);
  return ((d.atk ?? 0) + (d.hp ?? 0) + charm * 2) * power;
};

/** One hero looks for something better than what they're wearing. */
function shopForGear(sim: Sim, p: Party, h: Hero, slot: Slot, charm: number): boolean {
  const shop = sim.s.run.shop;
  const want = heroDef(h.cls).buys[slot];
  if (want <= 0) return false;
  const current = h[slot];
  const have = current ? worth(current, gearPower(current)) : 0;
  const budget = h.purse * B.spendShare;

  let gain = 0.02;
  let pickNew: ItemDef | null = null;
  let pickUsed: Gear | null = null;
  let price = 0;
  for (const item of ITEMS) {
    if (item.kind !== slot || (shop.stock[item.id] ?? 0) <= 0 || !itemAvailable(sim, item)) continue;
    const cost = newPrice(sim, item);
    const better = worth({ item: item.id }, 1) - have;
    if (cost <= budget && better > gain) {
      gain = better;
      pickNew = item;
      pickUsed = null;
      price = cost;
    }
  }
  for (const g of shop.rack) {
    const d = itemDef(g.item);
    if (d.kind !== slot || g.cond < 0.12) continue;
    const cost = usedPrice(sim, g);
    const better = worth(g, gearPower(g)) - have;
    // A bargain beats a slightly better new one.
    if (cost <= budget && better > gain * 0.82) {
      gain = better;
      pickUsed = g;
      pickNew = null;
      price = cost;
    }
  }
  if (!pickNew && !pickUsed) return false;
  const markup = pickUsed ? shop.markup.used : shop.markup[slot];
  if (markup > 1.3) p.facts.dear++;
  if (!chance(sim.s, 'world', keenness(sim, want, markup, charm))) return false;

  let g: Gear;
  if (pickUsed) {
    g = pickUsed;
    shop.rack = shop.rack.filter((x) => x.id !== g.id);
    count(sim, 'resold');
  } else {
    shop.stock[pickNew!.id] = shop.stock[pickNew!.id]! - 1;
    g = makeGear(sim, pickNew!.id);
  }
  const paid = earn(sim, pickUsed ? 'Second-hand' : 'Shop', price);
  g.sales++;
  g.earned += paid;
  h.purse -= price;
  p.earned += paid;
  // The old one goes in the bin. The bin is also the second-hand rack.
  if (current) shop.rack.push(current);
  h[slot] = g;
  refreshHero(h);
  sold(sim, p, h, slot, g.item, price);
  return true;
}

function sold(sim: Sim, p: Party, h: Hero, kind: ItemKind, item: string, price: number): void {
  count(sim, 'sold');
  count(sim, `sold.${kind}`);
  p.facts.bought++;
  emit(sim, { t: 'buy', party: p.id, hero: h.id, item, price });
}

/** Potions worth drinking at this hero's size, best first. */
function potionsFor(sim: Sim, h: Hero): ItemDef[] {
  return ITEMS.filter((i) => i.heal !== undefined && (sim.s.run.shop.stock[i.id] ?? 0) > 0 && itemAvailable(sim, i) && i.heal >= h.maxHp * 0.07).sort(
    (a, b) => b.heal! - a.heal!,
  );
}

function buyPotion(sim: Sim, p: Party, h: Hero, mult: number, desperate: boolean, charm: number): boolean {
  const shop = sim.s.run.shop;
  const want = heroDef(h.cls).buys.consumable + (desperate ? 1 : 0);
  const budget = h.purse * (desperate ? 0.9 : B.spendShare);
  const item = potionsFor(sim, h).find((i) => newPrice(sim, i) * mult <= budget);
  if (!item || !chance(sim.s, 'world', keenness(sim, want, shop.markup.consumable, charm))) return false;
  const price = newPrice(sim, item) * mult;
  shop.stock[item.id] = shop.stock[item.id]! - 1;
  p.earned += earn(sim, mult > 1 ? 'Amenities' : 'Shop', price);
  h.purse -= price;
  h.potions.push(item.id);
  sold(sim, p, h, 'consumable', item.id, price);
  return true;
}

function buyOddments(sim: Sim, p: Party, h: Hero, charm: number): void {
  const shop = sim.s.run.shop;
  for (const item of ITEMS) {
    if (item.kind !== 'consumable' || item.heal !== undefined || !itemAvailable(sim, item)) continue;
    const owned = item.pole ? h.pole : item.smoke ? h.smoke : h.insured;
    const paper = isPaper(item);
    if (owned || (!paper && (shop.stock[item.id] ?? 0) <= 0)) continue;
    const price = paper ? paperPrice(sim, item, h.level) : newPrice(sim, item);
    const want = heroDef(h.cls).buys.consumable * (paper ? 0.6 : 0.7);
    if (price > h.purse * 0.4 || !chance(sim.s, 'world', keenness(sim, want, shop.markup.consumable, charm))) continue;
    if (!paper) shop.stock[item.id] = shop.stock[item.id]! - 1;
    p.earned += earn(sim, 'Shop', price);
    h.purse -= price;
    if (item.pole) h.pole = true;
    else if (item.smoke) h.smoke = true;
    else h.insured = true;
    sold(sim, p, h, 'consumable', item.id, price);
  }
}

/** The whole party has a look round. A nicer counter sells more. Returns how many things they bought. */
export function visitShop(sim: Sim, p: Party, level: number): number {
  const charm = 0.09 * (level - 1);
  const before = p.facts.bought;
  for (const h of p.heroes) {
    if (!h.alive || h.cls === 'legend') continue;
    shopForGear(sim, p, h, 'weapon', charm);
    shopForGear(sim, p, h, 'armor', charm);
    shopForGear(sim, p, h, 'trinket', charm);
    if (buyPotion(sim, p, h, 1, false, charm) && chance(sim.s, 'world', 0.35)) buyPotion(sim, p, h, 1, false, charm);
    buyOddments(sim, p, h, charm);
  }
  return p.facts.bought - before;
}

/** Mid-raid, double price, for anyone looking poorly. */
export function visitVending(sim: Sim, p: Party): number {
  let n = 0;
  for (const h of p.heroes) {
    if (h.alive && h.cls !== 'legend' && h.hp < h.maxHp * 0.75 && h.potions.length < 2 && buyPotion(sim, p, h, 2, true, 0)) n++;
  }
  return n;
}

// ---------------------------------------------------------------------------------------------
// The landlord's side of the counter
// ---------------------------------------------------------------------------------------------

export function restock(sim: Sim, id: string, n: number): Result {
  const item = ITEMS.find((i) => i.id === id);
  if (!item || !itemAvailable(sim, item) || isPaper(item)) return no('That isn’t in the catalogue.');
  const shop = sim.s.run.shop;
  const have = shop.stock[id] ?? 0;
  const room = stockCap(sim) - have;
  if (room <= 0) return no('The shelf is full.');
  const unit = wholesale(sim, item);
  const take = Math.min(n, room, Math.floor(sim.s.run.gold / unit));
  if (take <= 0) return no('You can’t afford the stock.');
  spend(sim, 'Stock', unit * take);
  shop.stock[id] = have + take;
  return { ok: true };
}

export function scrapGear(sim: Sim, id: number): Result {
  const shop = sim.s.run.shop;
  const g = shop.rack.find((x) => x.id === id);
  if (!g) return no('Somebody’s bought it already.');
  shop.rack = shop.rack.filter((x) => x.id !== id);
  earn(sim, 'Scrap', scrapValue(sim, g));
  count(sim, 'scrapped');
  return { ok: true };
}

export function restoreGear(sim: Sim, id: number): Result {
  const g = sim.s.run.shop.rack.find((x) => x.id === id);
  if (!g) return no('Somebody’s bought it already.');
  if (g.cond > 0.97) return no('It’s as good as it’ll get.');
  if (!spend(sim, 'Stock', restoreCost(g))) return no('You can’t afford the polish.');
  g.cond = 1;
  count(sim, 'restored');
  return { ok: true };
}

/** Keeps the rack to a sensible size by scrapping whatever is worth least. */
export function trimRack(sim: Sim): void {
  const shop = sim.s.run.shop;
  const cap = B.rackCap + stockCap(sim);
  while (shop.rack.length > cap) {
    let worst = shop.rack[0]!;
    let low = Infinity;
    for (const g of shop.rack) {
      const v = gearValue(sim, g);
      if (v < low) {
        low = v;
        worst = g;
      }
    }
    scrapGear(sim, worst.id);
  }
}
