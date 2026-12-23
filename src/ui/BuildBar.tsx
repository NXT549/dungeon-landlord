/** Along the bottom of the board while something's being placed: what it is, what it costs, and whether it can go there. */
import type { Ref } from 'preact';
import { setUi } from '../app/store';
import { BUILDINGS, type BuildingId } from '../data';
import { Works } from '../render/board/buildings';
import { still } from '../render/still';
import { afford, canBuyDeed, canPlace, deedPrice, fits, priceToBuild, suits, toward, type Sim } from '../sim';
import { Cost } from './bits';
import { act } from './control';
import { legend, prospect } from './say';
import { Sum, Tip } from './Tip';

/** A building on its own, on a bit of card. */
const Model = still<{ what: BuildingId; level?: number; variant?: number; hurt?: boolean; stage?: number }>(({ what, level = 1, variant = 1, hurt = false, stage = 0 }) => (
  <svg class="model" viewBox="-37 -43 74 60" aria-hidden="true">
    <Works what={what} level={level} variant={variant} stage={stage} hurt={hurt} sails />
  </svg>
));

/** What to do before a hex has been chosen. Sometimes that's to buy one. */
function first(sim: Sim, what: BuildingId): string {
  if (sim.s.land.some((_, at) => fits(sim, what, at).ok)) return `Choose a hex. ${legend(what)}`;
  const way = toward(sim, what);
  if (!way) return 'Nothing on this island will take one.';
  if (way.deeds === 1) return 'Nothing on your land will take one. The dashed hexes would, if you bought them.';
  return `Nothing on your land will take one. The nearest ground that would is ${way.deeds} deeds away, starting with the star.`;
}

export function BuildBar({ bar, sim, what, at, build }: { bar: Ref<HTMLDivElement>; sim: Sim; what: BuildingId; at: number; build: () => void }) {
  const def = BUILDINGS[what];
  const price = priceToBuild(what);
  const money = afford(sim, price.marks, price.goods);
  const can = at >= 0 ? canPlace(sim, what, at) : money;
  const worth = at >= 0 && can.ok ? prospect(sim, what, at) : null;
  const tile = sim.s.land[at];
  const deed = tile && !tile.own && tile.t !== 'water' ? canBuyDeed(sim, at) : null;
  const say = [!can.ok ? can.why : worth ? worth.text : first(sim, what)];
  if (deed && !deed.ok) say.push(deed.why);
  else if (deed && !suits(sim, what, at).ok && toward(sim, what)?.at === at) say.push('This is on the way, though.');
  return (
    <div ref={bar} class="build-bar">
      <span class="build-pic">
        <Model what={what} />
      </span>
      <div class="build-what">
        <h3>{def.name}</h3>
        <Cost sim={sim} price={price} />
      </div>
      <p class={can.ok ? '' : 'wont'} aria-live="polite">
        {worth && worth.lines.length > 0 ? <Tip tip={() => <Sum title={worth.text} lines={worth.lines} />}>{worth.text}</Tip> : say.join(' ')}
      </p>
      <div class="build-do">
        {deed ? (
          <button type="button" class="btn btn-gold" onClick={() => act({ t: 'deed', at })} disabled={!deed.ok}>
            Buy the deed <Cost sim={sim} price={{ marks: deedPrice(sim, at), goods: {} }} />
          </button>
        ) : (
          at >= 0 && (
            <button type="button" class="btn btn-gold" onClick={build} disabled={!can.ok}>
              Build here
            </button>
          )
        )}
        <button type="button" class="btn btn-plain" onClick={() => setUi({ placing: null })}>
          Cancel
        </button>
      </div>
    </div>
  );
}
