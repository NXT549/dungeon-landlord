/**
 * Stewards: one for each district, who buys levels so you don't have to. A steward only takes what
 * costs a small share of your gold. Late on that's nearly everything, so once you hold a good many regions
 * they turn thrifty: between them they spend only a share of what comes in, out of the `purse` that earn()
 * fills, and the rest is there to save.
 * They don't open new businesses, and they don't shop while you're away.
 */
import { B, BUSINESSES, layerDef } from '../data';
import type { LayerId } from '../data/types';
import { available, buyLevels, costOf, owned } from './business';
import { taken } from './rivals';
import type { Sim } from './types';

/** Whether a district is ready for a steward: it takes one, and every business in it has a manager. */
export const stewardReady = (sim: Sim, layer: LayerId): boolean =>
  layerDef(layer).steward !== undefined && BUSINESSES.every((b) => b.layer !== layer || !available(sim, b) || sim.s.run.managers.includes(b.id));

/** Whether the stewards are leaving most of what comes in for you. */
export const thrifty = (sim: Sim): boolean => taken(sim) >= B.stewardThriftAfter;

/** Buys the cheapest level going in any district with a steward at work, for as long as the purse lasts. */
export function runStewards(sim: Sim): void {
  const run = sim.s.run;
  const working = Object.values(run.stewards).filter(Boolean).length;
  if (working === 0) return;
  // Nothing dearer than this share is ever bought, so there's no use for a bigger purse. It also stops
  // one that filled up over a night, or a pause, from being blown on the savings all at once.
  run.purse = Math.min(run.purse, run.gold * B.stewardShare);
  const careful = thrifty(sim);
  for (let i = 0; i < B.stewardBuys * working; i++) {
    let pick = '';
    let price = Math.min(careful ? run.purse : Infinity, run.gold * B.stewardShare);
    for (const b of BUSINESSES) {
      if (!run.stewards[b.layer] || owned(sim, b.id) === 0) continue;
      const cost = costOf(sim, b.id, 1);
      if (cost <= price) {
        pick = b.id;
        price = cost;
      }
    }
    if (!pick || !buyLevels(sim, pick, 1, true)) break;
    run.purse = Math.max(0, run.purse - price);
  }
}
