/** Along the bottom of the board while something's being placed: what it is, what it costs, and whether it can go there. */
import { setUi } from '../app/store';
import { BUILDINGS, type BuildingId } from '../data';
import { Works } from '../render/board/buildings';
import { still } from '../render/still';
import { afford, canPlace, priceToBuild, type Sim } from '../sim';
import { Cost } from './bits';
import { legend, prospect } from './say';
import { Sum, Tip } from './Tip';

/** A building on its own, on a bit of card. */
export const Model = still<{ what: BuildingId; level?: number; variant?: number; hurt?: boolean; stage?: number }>(({ what, level = 1, variant = 1, hurt = false, stage = 0 }) => (
  <svg class="model" viewBox="-37 -43 74 60" aria-hidden="true">
    <Works what={what} level={level} variant={variant} stage={stage} hurt={hurt} sails />
  </svg>
));

export function BuildBar({ sim, what, at, build }: { sim: Sim; what: BuildingId; at: number; build: () => void }) {
  const def = BUILDINGS[what];
  const price = priceToBuild(what);
  const money = afford(sim, price.marks, price.goods);
  const can = at >= 0 ? canPlace(sim, what, at) : money;
  const worth = at >= 0 && can.ok ? prospect(sim, what, at) : null;
  const say = !can.ok ? can.why : worth ? worth.text : `Choose a hex. ${legend(what)}`;
  return (
    <div class="build-bar">
      <span class="build-pic">
        <Model what={what} />
      </span>
      <div class="build-what">
        <h3>{def.name}</h3>
        <Cost sim={sim} price={price} />
      </div>
      <p class={can.ok ? '' : 'wont'} aria-live="polite">
        {worth && worth.lines.length > 0 ? <Tip tip={() => <Sum title={worth.text} lines={worth.lines} />}>{say}</Tip> : say}
      </p>
      <div class="build-do">
        {at >= 0 && (
          <button type="button" class="btn btn-gold build-here" onClick={build} disabled={!can.ok}>
            Build here
          </button>
        )}
        <button type="button" class="btn btn-plain" onClick={() => setUi({ placing: null })}>
          Cancel
        </button>
      </div>
    </div>
  );
}
