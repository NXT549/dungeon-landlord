/**
 * Stewards: one for each district, who buys levels so you don't have to. A steward only takes what
 * costs a small share of your gold, cheapest first, so saving up for something big still works.
 * They don't open new businesses, and they don't shop while you're away.
 */
import { B, BUSINESSES, layerDef } from '../data';
import type { LayerId } from '../data/types';
import { available, buyLevels, costOf, owned } from './business';
import type { Sim } from './types';

/** Whether a district is ready for a steward: it takes one, and every business in it has a manager. */
export const stewardReady = (sim: Sim, layer: LayerId): boolean =>
  layerDef(layer).steward !== undefined && BUSINESSES.every((b) => b.layer !== layer || !available(sim, b) || sim.s.run.managers.includes(b.id));

export function runStewards(sim: Sim): void {
  for (const [layer, on] of Object.entries(sim.s.run.stewards)) {
    if (!on) continue;
    for (let i = 0; i < B.stewardBuys; i++) {
      let pick = '';
      let price = sim.s.run.gold * B.stewardShare;
      for (const b of BUSINESSES) {
        if (b.layer !== layer || owned(sim, b.id) === 0) continue;
        const cost = costOf(sim, b.id, 1);
        if (cost <= price) {
          pick = b.id;
          price = cost;
        }
      }
      if (!pick || !buyLevels(sim, pick, 1, true)) break;
    }
  }
}
