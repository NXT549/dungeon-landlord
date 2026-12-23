/** The pages, in the order of their tabs. Each opens with its own first letter. */
import type { BadgeName } from '../render/art/Badge';
import type { Page } from '../sim';

export interface Tab {
  id: Page;
  name: string;
  badge: BadgeName;
}

export const TABS: readonly Tab[] = [
  { id: 'build', name: 'Build', badge: 'build' },
  { id: 'people', name: 'People', badge: 'people' },
  { id: 'trade', name: 'Trade', badge: 'trade' },
  { id: 'crown', name: 'Crown', badge: 'crown' },
  { id: 'accounts', name: 'Accounts', badge: 'accounts' },
];
