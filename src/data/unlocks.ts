import type { UnlockDef } from './types';

/**
 * Panels and speeds, in the order a first run meets them. Fixtures, items and permits carry their
 * own `unlock` or `needs`, so this list is only for things without a content file.
 */
export const UNLOCKS: UnlockDef[] = [
  { key: 'tab.build', name: 'Build', what: 'Dig rooms and fill them with bad ideas.', when: { minutes: 0 } },
  {
    key: 'tab.tenants', name: 'Tenants', what: 'Monsters are asking about the rooms.',
    when: { any: [{ run: 'kills', gte: 2 }, { run: 'raids', gte: 3 }, { life: 'prestiges', gte: 1 }] },
  },
  {
    key: 'tab.shop', name: 'Shop', what: 'Dead heroes leave swords behind. Live ones buy them.',
    when: { any: [{ run: 'gearFound', gte: 2 }, { run: 'raids', gte: 6 }, { life: 'prestiges', gte: 1 }] },
  },
  {
    key: 'tab.upgrades', name: 'Upgrades', what: 'Planning permits. Some of them are real.',
    when: { any: [{ run: 'goldEarned', gte: 190 }, { life: 'prestiges', gte: 1 }] },
  },
  {
    key: 'tab.ledger', name: 'Ledger', what: 'Where the money came from, and where it went.',
    when: { any: [{ run: 'goldEarned', gte: 480 }, { life: 'prestiges', gte: 1 }] },
  },
  {
    key: 'tab.guild', name: 'Guild Board', what: 'Regulars, reviews, contracts and Kevin.',
    when: { any: [{ run: 'survivors', gte: 12 }, { life: 'prestiges', gte: 1 }] },
  },
  {
    key: 'tab.collections', name: 'Collections', what: 'Odd things heroes leave behind.',
    when: { any: [{ life: 'curios', gte: 1 }, { run: 'raids', gte: 45 }] },
  },
  { key: 'speed.2', name: 'Double speed', what: 'Two floors, twice the pace.', when: { any: [{ floors: 2 }, { life: 'prestiges', gte: 1 }] } },
  { key: 'speed.4', name: 'Quadruple speed', what: 'Time Share is yours. Every fourth second.', when: { perk: 'timeshare' } },
];
