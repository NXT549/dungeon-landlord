/** Along the bottom of the board while something's being placed: what it is, what it costs, and whether it can go there. */
import type { Ref } from 'preact';
import { setUi } from '../app/store';
import { BUILDINGS, type BuildingId } from '../data';
import { Works } from '../render/board/buildings';
import { Print } from '../render/Print';
import { still } from '../render/still';
import { afford, canBuyDeed, canPlace, deedPrice, fits, num, priceToBuild, shortfall, suits, toward, type Sim } from '../sim';
import { Cost, Marks } from './bits';
import { act } from './control';
import { prospect, tenth } from './say';
import { buyRest, missing } from './Short';
import { Sum, Tip } from './Tip';

/** A building on its own, on a bit of card. */
const Model = still<{ what: BuildingId }>(({ what }) => (
  <Print name={`model ${what}`} class="model" viewBox="-37 -43 74 60">
    <Works what={what} level={BUILDINGS[what].stages ? 3 : 1} variant={1} sails />
  </Print>
));

/** What to say about ground that isn't yours. */
function abroad(sim: Sim, what: BuildingId, at: number): string {
  const would = suits(sim, what, at);
  const way = toward(sim, what);
  if (way?.at !== at || sim.s.land.some((_, x) => fits(sim, what, x).ok)) return would.ok ? 'It would do, but it isn’t in your lease.' : would.why;
  if (would.ok) return 'Nothing on your land will take one. This would, if you bought it.';
  return `Nothing on your land will take one. The nearest ground that would is ${way.deeds} deeds away, and this is the first.`;
}

interface BarProps {
  bar: Ref<HTMLDivElement>;
  sim: Sim;
  what: BuildingId;
  at: number;
  /** Where it was suggested that you put it. */
  first: number;
  /** How many of them have gone up since it was picked. */
  put: number;
  build: () => void;
}

export function BuildBar({ bar, sim, what, at, first, put, build }: BarProps) {
  const def = BUILDINGS[what];
  const price = priceToBuild(sim, what);
  const money = afford(sim, price.marks, price.goods);
  const can = at >= 0 ? canPlace(sim, what, at) : money;
  const worth = at >= 0 && can.ok ? prospect(sim, what, at) : null;
  const tile = sim.s.land[at];
  const deed = tile && !tile.own && tile.t !== 'water' ? canBuyDeed(sim, at) : null;
  // If it's only goods that are missing, somebody will sell you some.
  const short = !money.ok && (at < 0 || fits(sim, what, at).ok) ? shortfall(sim, price) : null;
  const say = [put > 0 ? `That’s ${put === 1 ? 'one' : num(put)}.` : '', short ? missing(short) : deed ? abroad(sim, what, at) : !can.ok ? can.why : at < 0 ? 'Nothing on this island will take one.' : (worth?.text ?? '')];
  if (deed && !deed.ok) say.push(deed.why);
  else if (worth && put === 0 && at === first) say.push('Or try another hex.');
  return (
    <div ref={bar} class="build-bar">
      <span class="build-pic">
        <Model what={what} />
      </span>
      <div class="build-what">
        <h3>{def.name}</h3>
        <Cost sim={sim} price={price} />
      </div>
      <p class={can.ok || short || deed?.ok ? '' : 'wont'} aria-live="polite">
        {worth && worth.lines.length > 0 ? <Tip tip={() => <Sum title={worth.text} lines={worth.lines} />}>{say.join(' ').trim()}</Tip> : say.join(' ').trim()}
      </p>
      <div class="build-do">
        {deed ? (
          <button type="button" class="btn btn-main" onClick={() => act({ t: 'deed', at })} disabled={!deed.ok}>
            Buy the deed <Cost sim={sim} price={{ marks: deedPrice(sim, at), goods: {} }} />
          </button>
        ) : short ? (
          <button type="button" class="btn btn-main" onClick={() => buyRest(short)}>
            Buy the rest <Marks>−{tenth(short.marks)}</Marks>
          </button>
        ) : (
          at >= 0 && (
            <button type="button" class="btn btn-main" data-once onClick={build} disabled={!can.ok}>
              {put > 0 ? 'Another here' : 'Build here'}
            </button>
          )
        )}
        <button type="button" class="btn btn-plain" onClick={() => setUi({ placing: null })}>
          {put > 0 ? 'Done' : 'Cancel'}
        </button>
      </div>
    </div>
  );
}
