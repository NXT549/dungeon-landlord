import { describe, expect, it } from 'vitest';
import { B, BUILDINGS, GOALS, GOODS, type BuildingId } from '../../src/data';
import {
  alerts, asked, cheapest, crewOf, feed, fuelDays, hours, join, lower, more, nestEgg, opening, ordered, places, prospects, raise, refresh, remedy, room, shareOut, staff, table, woodpile, type Alert, type Building,
  type Fix, type Sim,
} from '../../src/sim';
import { built, game, ok, stock } from './helpers';

const alert = (sim: Sim, id: string): Alert | undefined => alerts(sim).find((a) => a.id === id);
/** Says that somewhere has been waiting for something, or had nowhere to put it, for most of the week. */
const stop = (b: Building, k: 'without' | 'full', good: 'grain' | 'flour' | 'stone' | 'bread' | 'timber' | 'wool'): void => void Object.assign(b, { idle: true, use: 0.1, waits: { k, good } });
/** Enough people to go round, with somewhere to sleep, and nobody hungry about it. */
function crowd(sim: Sim, n: number): void {
  for (let i = 0; i < n / 4; i++) built(sim, 'cottage');
  join(sim, n, 0);
  for (const p of sim.s.settlers) p.home ??= sim.s.buildings[0]!.id;
  shareOut(sim);
}
/** A chain that's running, with every place filled. */
function chain(sim: Sim, ...what: BuildingId[]): Building[] {
  const works = what.map((x) => built(sim, x));
  crowd(sim, 16);
  stock(sim, { timber: 40, firewood: 100, grain: 150, flour: 100 });
  return works;
}

describe('what would help', () => {
  it('is boats, until there are a couple of them, and then bread', () => {
    const sim = game();
    expect(feed(sim)).toEqual({ k: 'build', what: 'fishery' });
    built(sim, 'fishery');
    built(sim, 'fishery');
    // Nobody can bake what hasn't been milled, or mill what hasn't been grown.
    expect(feed(sim)).toEqual({ k: 'build', what: 'farm' });
    chain(sim, 'farm');
    expect(feed(sim)).toEqual({ k: 'build', what: 'bakery' });
    stock(sim, { flour: 0 });
    expect(feed(sim)).toEqual({ k: 'build', what: 'mill' });
  });

  it('is found by walking back along the chain to whoever isn’t keeping up', () => {
    const sim = game();
    const [farm, mill, bakery] = chain(sim, 'farm', 'mill', 'bakery') as [Building, Building, Building];
    expect(more(sim, 'bread')).toEqual({ k: 'build', what: 'bakery' });
    // Another baker would only have nothing to bake.
    stock(sim, { flour: 0 });
    expect(more(sim, 'bread')).toEqual({ k: 'build', what: 'mill' });
    stop(bakery, 'without', 'flour');
    stop(mill, 'without', 'grain');
    stock(sim, { grain: 0 });
    expect(more(sim, 'bread')).toEqual({ k: 'build', what: 'farm' });
    ok(sim, { t: 'hands', id: farm.id, want: 1 });
    expect(more(sim, 'bread')).toEqual({ k: 'hands', id: farm.id });
    farm.hurt = true;
    expect(more(sim, 'bread')).toEqual({ k: 'mend', id: farm.id });
    farm.todo = 1;
    expect(more(sim, 'bread')).toEqual({ k: 'wait', id: farm.id });
    farm.hurt = false;
    farm.todo = 0;
    // Nothing grows in winter, whoever you put in the field.
    sim.s.tick = hours(3 * B.DAYS);
    expect(more(sim, 'bread')).toEqual({ k: 'buy', good: 'grain' });
  });

  it('is a bed, if that’s what’s keeping a place empty, or somebody who’s standing about', () => {
    const sim = game();
    const farm = built(sim, 'farm');
    farm.want = places(farm);
    for (const p of sim.s.settlers) p.job = null;
    expect(room(sim)).toEqual({ k: 'build', what: 'cottage' });
    expect(more(sim, 'grain')).toEqual({ k: 'build', what: 'cottage', for: farm.id });
    const site = raise(sim, 'cottage', sim.s.land.findIndex((t, at) => t.t === 'meadow' && !sim.plan.at[at]), 2);
    expect(room(sim)).toEqual({ k: 'wait', id: site.id });
    sim.s.buildings = sim.s.buildings.filter((b) => b !== site);
    built(sim, 'cottage');
    expect(room(sim)).toBeNull();
    expect(staff(sim, farm.id)).toBeNull();
    expect(more(sim, 'grain')).toEqual({ k: 'short', id: farm.id });
    const quarry = built(sim, 'quarry');
    sim.s.settlers[0]!.job = quarry.id;
    stop(quarry, 'full', 'stone');
    expect(staff(sim, farm.id)).toEqual({ k: 'spare', id: quarry.id });
    expect(more(sim, 'grain')).toEqual({ k: 'spare', id: quarry.id });
  });

  it('is a townhouse, for anybody who can have one and has the money', () => {
    const sim = game();
    sim.s.rank = 2;
    sim.s.coin = 500;
    for (const tile of sim.s.land) if (tile.t !== 'water') tile.own = true;
    refresh(sim);
    expect(room(sim)).toEqual({ k: 'build', what: 'townhouse' });
    sim.s.coin = 60;
    expect(room(sim)).toEqual({ k: 'build', what: 'cottage' });
  });

  it('is the other recipe, when there’s plenty of what they’re making now', () => {
    const sim = game();
    // There's a hut on the island when you get there.
    const hut = sim.s.buildings.find((b) => b.what === 'woodcutter')!;
    hut.recipe = 0;
    shareOut(sim);
    stock(sim, { timber: B.WARN.plenty + 1 });
    expect(more(sim, 'firewood')).toEqual({ k: 'recipe', id: hut.id, recipe: 1 });
    stock(sim, { timber: 3 });
    expect(more(sim, 'firewood')).toEqual({ k: 'build', what: 'woodcutter' });
  });

  it('is to buy it, if it can’t be made here at all', () => {
    const sim = game();
    // An iron mine takes a market charter, and so does anybody to do anything with what comes out of it.
    expect(more(sim, 'tools')).toEqual({ k: 'buy', good: 'tools' });
    expect(cheapest(sim, ['bread', 'fish'])?.k).toBe('buy');
    for (const g of ['bread', 'fish'] as const) sim.s.markets.home[g].s = 0;
    expect(cheapest(sim, ['bread', 'fish'])).toBeNull();
  });
});

describe('work for people with nothing to do', () => {
  it('is whatever clears the most out of what there’s something to make from', () => {
    const sim = game();
    for (const tile of sim.s.land) if (tile.t !== 'water') tile.own = true;
    refresh(sim);
    stock(sim, { grain: 0, flour: 0 });
    const best = opening(sim) as { k: 'build'; what: BuildingId };
    expect(best.k).toBe('build');
    // Nobody's told to put up a mill with nothing to grind.
    expect(BUILDINGS[best.what].recipes![0]!.uses).toBeUndefined();
    const made = Object.keys(BUILDINGS[best.what].recipes![0]!.makes)[0] as 'timber';
    stock(sim, { [made]: sim.plan.room });
    expect(opening(sim)).not.toEqual(best);
    const site = raise(sim, 'farm', sim.s.land.findIndex((t, at) => t.t === 'soil' && !sim.plan.at[at]), 2);
    expect(opening(sim)).toEqual({ k: 'wait', id: site.id });
  });

  it('is room for one more in what there is already, if there’s no ground left for another', () => {
    const sim = game();
    sim.s.rank = 1;
    sim.s.coin = 5000;
    const what = (opening(sim) as { what: BuildingId }).what;
    const b = built(sim, what);
    stock(sim, { timber: 60, stone: 60, tools: 20 });
    // Everywhere else that would do has something on it.
    for (const [at, tile] of sim.s.land.entries()) if (!sim.plan.at[at] && tile.t !== 'water') raise(sim, 'well', at, 0);
    expect(opening(sim)).toEqual({ k: 'improve', id: b.id });
  });
});

describe('what’s in the stores', () => {
  it('is worth something to somebody who’s running out of money, unless it’s supper', () => {
    const sim = game();
    stock(sim, { timber: 0, stone: 0, firewood: 0, tools: 0, cloth: 0, ale: 0, bread: 100, fish: 100 });
    expect(nestEgg(sim)).toBeNull();
    stock(sim, { wool: 40, stone: 10 });
    const egg = nestEgg(sim)!;
    expect(egg).toMatchObject({ good: 'wool', fix: { k: 'sell', good: 'wool' } });
    expect(egg.marks).toBeGreaterThan(GOODS.wool.price * 10);
    // What's used in a few days isn't going spare.
    sim.s.pace.wool.used = 40;
    expect(nestEgg(sim)).toMatchObject({ good: 'stone' });
  });

  it('is judged by how fast it’s going, not by how much there is', () => {
    const sim = game();
    stock(sim, { bread: 30, fish: 0, grain: 0 });
    expect(table(sim)).toEqual({ eaten: 8, made: 0, lasts: 30 / 8 });
    sim.s.pace.bread.made = 6;
    expect(table(sim)).toEqual({ eaten: 8, made: 6, lasts: 15 });
    // The storekeeper buying it in counts, for as long as he goes on.
    sim.s.pace.bread.bought = 2;
    expect(table(sim).lasts).toBe(Infinity);
    expect(alert(sim, 'food')).toBeUndefined();
  });

  it('is looked at with next season’s cold in mind', () => {
    const sim = game();
    sim.s.tick = hours(3 * B.DAYS - 2);
    stock(sim, { firewood: 10 });
    sim.s.pace.firewood.made = 3;
    const wood = woodpile(sim);
    expect(wood.season).toBe(3);
    expect(wood.lasts).toBeGreaterThan(fuelDays(sim));
    expect(alert(sim, 'fuel')?.text).toMatch(/^You cut 3 firewood a day, and winter takes 7\./);
    // Ovens and forges burn it too.
    sim.s.pace.firewood.used = 12;
    expect(woodpile(sim).burnt).toBeGreaterThan(wood.burnt);
    sim.s.pace.firewood.made = 30;
    expect(alert(sim, 'fuel')).toBeUndefined();
  });
});

describe('a remedy', () => {
  const sim = game();
  const [farm, mill] = [built(sim, 'farm'), built(sim, 'mill')];
  shareOut(sim);
  const says = (f: Fix | null): string => remedy(sim, f);

  it('says what to do in a few words, or nothing at all', () => {
    expect(says(null)).toBe('');
    expect(says({ k: 'build', what: 'bakery' })).toBe('A bakery would help.');
    expect(says({ k: 'build', what: 'mill' })).toBe('Another mill would help.');
    expect(says({ k: 'build', what: 'cottage', for: mill.id })).toBe('The mill needs hands, and they’d need a cottage.');
    expect(says({ k: 'improve', id: mill.id })).toMatch(/improved the mill.*one more/);
    expect(says({ k: 'mend', id: mill.id })).toBe('The mill wants mending.');
    expect(says({ k: 'hands', id: farm.id })).toBe('There’s room for another hand at the farm.');
    expect(says({ k: 'short', id: farm.id })).toBe('The farm is short of hands.');
    expect(says({ k: 'spare', id: farm.id })).toBe('The farm could spare somebody.');
    expect(says({ k: 'fewer', id: farm.id })).toBe(`${crewOf(sim, farm.id).length} hands are being paid to look at it.`);
    expect(says({ k: 'wait', id: mill.id })).toBe('There’s a mill on the way.');
    expect(says({ k: 'wait', id: Object.assign(farm, { hurt: true }).id })).toBe('The farm is being mended.');
    expect(says({ k: 'sell', good: 'wool' })).toMatch(/storekeeper would sell/);
    const hut = built(sim, 'woodcutter');
    expect(says({ k: 'recipe', id: hut.id, recipe: 1 })).toBe('The woodcutter could make firewood instead.');
  });

  it('doesn’t send anybody to the merchants for what they haven’t got', () => {
    const { bread } = sim.s.markets.home;
    const usual = bread.s;
    expect(says({ k: 'buy', good: 'bread' })).toBe('The merchants have bread.');
    bread.s = usual * 0.2;
    expect(says({ k: 'buy', good: 'bread' })).toBe('The merchants have bread, at a price.');
    bread.s = 0;
    expect(says({ k: 'buy', good: 'bread' })).toBe('');
  });

  it('puts a figure on a new place to work', () => {
    expect(prospects(sim, { k: 'build', what: 'fishery' })).toMatch(/^A fishery would clear \d+ a day\.$/);
    expect(prospects(sim, { k: 'wait', id: mill.id })).toBe('There’s a mill on the way.');
    expect(prospects(sim, null)).toBe('');
  });
});

describe('what’s said about it', () => {
  it('goes with what would put it right, and is said once', () => {
    const sim = game();
    const [farm, mill, bakery] = chain(sim, 'farm', 'mill', 'bakery') as [Building, Building, Building];
    stock(sim, { bread: 10, fish: 0, grain: 0, flour: 0 });
    stop(mill, 'without', 'grain');
    stop(bakery, 'without', 'flour');
    const food = alert(sim, 'food')!;
    expect(food).toMatchObject({ how: 3, page: 'trade', text: expect.stringMatching(/^There’s no supper in the stores tonight\. The merchants have (bread|fish)\.$/) });
    stock(sim, { bread: 60 });
    expect(alert(sim, 'food')).toMatchObject({ how: 2, page: 'build', fix: { k: 'build', what: 'farm' }, text: 'You make no suppers, and eat 24 a day. Another farm would help.' });
    // The mill and the bakery would say the same, and it's been said.
    expect(alerts(sim).filter((a) => /^without/.test(a.id))).toEqual([]);
    sim.s.pace.bread.made = 30;
    // With supper seen to, it's the first in the chain that speaks up.
    expect(alerts(sim).filter((a) => /^without/.test(a.id)).map((a) => a.text)).toEqual(['The mill is short of grain. Another farm would help.']);
    farm.todo = 0;
    raise(sim, 'farm', sim.s.land.findIndex((t, at) => t.t === 'soil' && !sim.plan.at[at]), 2);
    // Somebody's seeing to it, and it was only a nuisance.
    expect(alerts(sim).filter((a) => /^without/.test(a.id))).toEqual([]);
  });

  it('is about whatever’s at the end of the queue, when everything behind it has stopped', () => {
    const sim = game();
    const [farm, mill, bakery] = chain(sim, 'farm', 'mill', 'bakery') as [Building, Building, Building];
    const { room: most } = sim.plan;
    stock(sim, { grain: most, flour: most, bread: most });
    stop(farm, 'full', 'grain');
    stop(mill, 'full', 'flour');
    stop(bakery, 'full', 'bread');
    const full = (): string[] => alerts(sim).filter((a) => /^full/.test(a.id)).map((a) => a.text);
    expect(full()).toEqual(['No room for more bread, so the bakery has stopped. The storekeeper would sell some, if you asked.']);
    ok(sim, { t: 'order', good: 'bread', order: { keep: 50, sell: true, buy: false } });
    expect(full()).toEqual(['No room for more bread, so the bakery has stopped. 2 hands are being paid to look at it.']);
    expect(alert(sim, 'fullbakery')).toMatchObject({ building: bakery.id, fix: { k: 'fewer', id: bakery.id } });
  });

  it('puts every empty place on one line, with somebody for it if there’s anybody', () => {
    const sim = game();
    sim.s.buildings = sim.s.buildings.filter((b) => BUILDINGS[b.what].hands === 0);
    for (const what of ['farm', 'mill', 'bakery', 'quarry'] as const) built(sim, what);
    built(sim, 'cottage');
    for (const p of sim.s.settlers) p.job = null;
    const works = sim.s.buildings.filter((b) => BUILDINGS[b.what].hands > 0);
    expect(alert(sim, 'nobody')).toMatchObject({ page: 'people', text: 'Nobody to work at the farm, the mill or 2 other places.' });
    const [quarry] = works.filter((b) => b.what === 'quarry');
    for (const p of sim.s.settlers) p.job = quarry!.id;
    stop(quarry!, 'full', 'stone');
    stock(sim, { stone: sim.plan.room });
    expect(alert(sim, 'nobody')).toMatchObject({ fix: { k: 'spare', id: quarry!.id }, text: 'Nobody to work at the farm, the mill or 1 other place. The quarry could spare somebody.' });
  });

  it('mentions a contract as soon as there’s enough to keep it', () => {
    const sim = game();
    const c = { id: 40, patron: 'baron', good: 'stone', qty: 30, done: 10, reward: 200, penalty: 50, standing: 4, until: sim.s.tick + hours(10), days: 14, signed: true } as const;
    sim.s.contracts.push({ ...sim.s.contracts[0], ...c } as never);
    stock(sim, { stone: 19 });
    expect(alert(sim, 'ready40')).toBeUndefined();
    stock(sim, { stone: 20 });
    expect(alert(sim, 'ready40')).toMatchObject({ how: 1, page: 'crown', letter: 40, text: `You have all the stone that ${lower('The Baron')} wants.` });
    sim.s.contracts.at(-1)!.until = sim.s.tick + hours(3);
    expect(alert(sim, 'ready40')).toMatchObject({ how: 2 });
    stock(sim, { stone: 5 });
    expect(alert(sim, 'contract40')).toMatchObject({ how: 2, letter: 40, text: 'The Baron wants 20 more stone in 3 days.' });
  });
});

describe('whether anybody’s waiting for one', () => {
  it('is a matter of what the steward wants, until it’s begun', () => {
    const sim = game();
    expect(GOALS[sim.s.goal]!.id).toBe('food');
    expect([ordered(sim, 'fishery'), ordered(sim, 'farm')]).toEqual([true, false]);
    raise(sim, 'fishery', sim.s.land.findIndex((t, at) => t.own && t.t === 'meadow' && !sim.plan.at[at]), 2);
    expect(ordered(sim, 'fishery')).toBe(false);
    // Two cottages means two, and there's one to begin with.
    sim.s.goal = GOALS.findIndex((g) => g.id === 'beds');
    expect(ordered(sim, 'cottage')).toBe(true);
    built(sim, 'cottage');
    expect(ordered(sim, 'cottage')).toBe(false);
  });

  it('is also a matter of what’s run short', () => {
    const sim = game();
    sim.s.goal = GOALS.length;
    built(sim, 'fishery');
    built(sim, 'farm');
    shareOut(sim);
    stock(sim, { bread: 100, fish: 100, firewood: 100 });
    expect(asked(sim, 'cottage')).toBe(alerts(sim).some((a) => a.fix?.k === 'build' && a.fix.what === 'cottage'));
    sim.s.settlers[0]!.home = null;
    for (const b of sim.s.buildings) if (b.what === 'cottage') b.hurt = true;
    refresh(sim);
    join(sim, 12, 0);
    expect(alert(sim, 'homeless')!.fix).toEqual({ k: 'build', what: 'cottage' });
    expect(asked(sim, 'cottage')).toBe(true);
  });
});
