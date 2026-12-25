/**
 * A copy of the game on the player's own device, so that it opens without the internet, and the offer that some browsers make of an icon
 * and a window for it. tools/worker.js is what keeps the copy, and knows when there's a newer one.
 */
import { spareMoment } from '../render/spare';
import { setUi } from './store';

/** What a browser sends when it would put the game in with the other programs. It's only good for once. */
interface Offer extends Event {
  prompt(): Promise<unknown>;
}

export const copy = {
  /** Whether all of it's here. */
  kept: false,
  offer: null as Offer | null,
};

function change(patch: Partial<typeof copy>): void {
  Object.assign(copy, patch);
  setUi({});
}

/** Safari doesn't make offers. It has a menu, and says whether anybody has been through it. */
export const byHand = (): boolean => (navigator as { standalone?: boolean }).standalone === false;

export function install(): void {
  void copy.offer?.prompt();
  change({ offer: null });
}

/** Only where the page says there's something to keep, which isn't while the game's being worked on, nor in the Windows program. */
export async function keepCopy(): Promise<void> {
  if (!document.querySelector('link[rel="manifest"]')) return;
  addEventListener('beforeinstallprompt', (e) => {
    // Otherwise a phone puts it over the bottom of the page, whatever's there.
    e.preventDefault();
    change({ offer: e as Offer });
  });
  addEventListener('appinstalled', () => change({ offer: null }));
  try {
    // A browser that's short of room throws things away, saves and all. If you've got an icon, it can be asked not to.
    if (matchMedia('(display-mode: standalone)').matches) void navigator.storage?.persist?.();
    const { serviceWorker } = navigator;
    if (!serviceWorker) return;
    // It fetches everything over again, so not while somebody's waiting for the title.
    await spareMoment();
    await serviceWorker.register('./sw.js');
    await serviceWorker.ready;
    change({ kept: true });
  } catch {
    // A private window, say, or a page inside somebody else's. It plays just the same, as long as there's internet.
  }
}
