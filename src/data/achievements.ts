/** Things done once, kept across reigns. Each one adds a little to everything you earn. */
import type { AchievementDef } from './types';

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'firststaff', name: 'Delegation', desc: 'Hire your first manager.', done: { manager: 'ale' } },
  { id: 'taps', name: 'Repetitive Strain', desc: 'Tap 1,000 times, all told.', done: { life: 'taps', gte: 1000 } },
  { id: 'steward', name: 'Middle Management', desc: 'Hire a steward.', done: { steward: 'inn' } },
  { id: 'clerk', name: 'Paperwork', desc: 'Hire the quest clerk.', done: { clerk: true } },
  { id: 'ale500', name: 'A Lot of Taps', desc: 'Own 500 Ale Taps.', done: { owned: 'ale', gte: 500 } },
  { id: 'renown', name: 'Word Gets Round', desc: 'Reach 500 Renown in one reign.', done: { renown: 500 } },
  { id: 'penthouse', name: 'Top Floor', desc: 'Open the penthouse.', done: { owned: 'penthouse', gte: 1 } },
  { id: 'might', name: 'A Proper Army', desc: 'Muster 100,000 Might.', done: { might: 100000 } },
  { id: 'buyout', name: 'Friendly Takeover', desc: 'Hold a region that used to be somebody else’s.', done: { regions: 1 } },
  { id: 'province', name: 'Out of Business', desc: 'Take every region a rival has.', done: { provinces: 1 } },
  { id: 'victories', name: 'Hostile Takeover', desc: 'Win ten attacks, all told.', done: { life: 'victories', gte: 10 } },
  { id: 'repelled', name: 'Not Today', desc: 'See off ten raids, all told.', done: { life: 'repelled', gte: 10 } },
  { id: 'marshal', name: 'Chain of Command', desc: 'Hire a marshal.', done: { marshal: true } },
  { id: 'reign1', name: 'Early Retirement', desc: 'Abdicate.', done: { reigns: 1 } },
  { id: 'reign3', name: 'Serial Retiree', desc: 'Abdicate three times.', done: { reigns: 3 } },
  { id: 'crowns', name: 'Hat Collection', desc: 'Earn 1,000 Crowns, all told.', done: { crowns: 1000 } },
  { id: 'map', name: 'Landlord of All', desc: 'Hold the whole map at once.', done: { crowned: true } },
];
