/** The five rivals: what they hold, how they bargain, and which of their regions you can go after. */
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { B, REGIONS, RIVALS, TERRAIN_BONUS, regionDef } from '../../data';
import type { RegionDef, RivalDef, RivalId } from '../../data/types';
import { freeMight, might } from '../../sim/business';
import { feeOf, holdingOut, holds, priceOf, reachable, regionsOf, snub } from '../../sim/rivals';
import { warOpen } from '../../sim/war';
import { Badge } from '../art/Badge';
import { Print } from '../art/Textures';
import { Bust, Gold, Meter } from '../bits';
import { act } from '../control';
import { num } from '../hooks';
import { Icon } from '../Icon';
import { Postcard } from '../map/Postcard';
import { Emblem } from '../map/seats';
import { still } from '../still';
import { PageHead, Teaser } from './parts';
import { AttackPlanner, Campaign, Marshal } from './WarParts';

/** What the price war in progress has left, if there is one. */
function PriceWar() {
  const war = game.sim!.s.run.priceWar;
  if (!war) return null;
  const r = regionDef(war.region);
  const total = RIVALS.find((v) => v.id === r.owner)!.war!.seconds;
  const left = Math.ceil(war.left / B.TPS);
  return (
    <section class="price-war">
      <Badge name="town" size={34} />
      <b>Price war in {r.name}</b>
      <span>{left}s left</span>
      <Meter value={total - left} max={total} label={`Price war in ${r.name}`} />
    </section>
  );
}

function Region({ r }: { r: RegionDef }) {
  const sim = game.sim!;
  const gold = sim.s.run.gold;
  const war = sim.s.run.priceWar;
  const picked = ui.region === r.id;
  const near = reachable(sim, r.id);
  const refused = snub(sim, r.owner) !== null;
  const fighting = war?.region === r.id;
  const stubborn = holdingOut(sim, r.id);
  const price = priceOf(sim, r.id);
  const cost = stubborn ? feeOf(sim, r.id) : price;
  const can = near && !refused && !fighting && (!stubborn || !war) && gold >= cost;
  const why = `Each region you take multiplies the next price by ${B.buyoutGrowth}. After your first ${B.lateAfter}, by ${B.lateGrowth}: the last holdouts are dear.`;
  const marching = sim.s.run.war?.region === r.id;
  const planning = ui.attack === r.id && near && warOpen(sim) && !marching;
  return (
    <div class={`region ${picked ? 'picked' : ''}`}>
      <Postcard region={r.id} terrain={r.terrain} />
      <span class="region-name">
        <b>{r.name}</b>
        <small>{TERRAIN_BONUS[r.terrain].desc}</small>
        {near && stubborn && (
          <small>
            Then <Gold n={price} /> to buy.
          </small>
        )}
        {picked && r.sight && (
          <small class="region-sight">
            {r.sight.name}. {r.sight.text}
          </small>
        )}
      </span>
      {!near ? (
        <small class="region-far">Too far off</small>
      ) : fighting ? (
        <span class="region-far">Undercutting…</span>
      ) : (
        <button
          type="button"
          class={`region-buy ${can ? 'can' : ''}`}
          aria-disabled={!can}
          title={why}
          onClick={() => act(stubborn ? { do: 'pricewar', region: r.id } : { do: 'buyout', region: r.id })}
        >
          <span>{stubborn ? 'Price war' : 'Buy out'}</span>
          <span class="buy-cost">
            <Gold n={cost} />
          </span>
        </button>
      )}
      {near && warOpen(sim) && !fighting && (
        <button type="button" class={`region-attack ${planning ? 'on' : ''}`} aria-expanded={planning} disabled={marching} onClick={() => setUi({ attack: planning ? null : r.id })}>
          <Icon name="swords" size={14} /> {marching ? 'Marching' : 'Attack'}
        </button>
      )}
      {planning && <AttackPlanner region={r.id} />}
    </div>
  );
}

/** A rival's mark, as it's printed on their flags. */
const Mark = still<{ id: RivalId }>(({ id }) => (
  <svg class="mark" viewBox="-5.5 -5.5 11 11" width="22" height="22" aria-hidden="true">
    <Emblem id={id} />
  </svg>
));

function Rival({ rival }: { rival: RivalDef }) {
  const sim = game.sim!;
  const theirs = regionsOf(rival.id);
  const left = theirs.filter((r) => !holds(sim, r.id));
  // Those on your border, plus whichever one you've tapped on the map.
  const shown = left.filter((r) => reachable(sim, r.id) || ui.region === r.id);
  const hidden = left.length - shown.length;
  const refusal = snub(sim, rival.id);
  return (
    <article class={`rival ${left.length === 0 ? 'beaten' : ''}`} style={{ '--c': rival.color }}>
      <header>
        <Print weave="check" scale={2} />
        <Mark id={rival.id} />
        <h3>{rival.name}</h3>
        <span class="pips" title="Regions you’ve taken from them">
          {theirs.map((r) => (
            <i key={r.id} class={holds(sim, r.id) ? 'on' : ''} />
          ))}
          <span>
            {theirs.length - left.length} of {theirs.length}
            <span class="sr"> yours</span>
          </span>
        </span>
      </header>
      <div class="rival-who">
        {rival.art && <Bust art={rival.art} size={76} />}
        <p>
          <b>{rival.leader}</b>
          {left.length === 0 ? `Bought out. Everything earns ×${B.provinceProfit} for it.` : rival.habit}
        </p>
        {left.length === 0 && (
          <span class="stamp" aria-hidden="true">
            Sold
          </span>
        )}
      </div>
      {left.length > 0 && (
        <>
          {refusal && <p class="rival-refusal">{refusal}</p>}
          {shown.map((r) => (
            <Region key={r.id} r={r} />
          ))}
          <p class="rival-prize">
            {hidden > 0 && `${hidden} more further off. `}Take all {theirs.length}: everything earns ×{B.provinceProfit}.
          </p>
        </>
      )}
    </article>
  );
}

export function RivalsHead() {
  return (
    <PageHead page="rivals" title="Rivals">
      You hold {game.sim!.s.run.regions.length + 1} of {REGIONS.length} regions
    </PageHead>
  );
}

export function RivalsPanel() {
  const sim = game.sim!;
  // Those you can deal with first, the beaten last.
  const rank = (v: RivalDef): number => {
    const left = regionsOf(v.id).filter((r) => !holds(sim, r.id));
    return left.length === 0 ? 2 : left.some((r) => reachable(sim, r.id)) ? 0 : 1;
  };
  const list = RIVALS.filter((v) => v.id !== 'you').sort((a, b) => rank(a) - rank(b));
  return (
    <>
      <p class="page-note">Each region you buy raises everything you earn by {Math.round((B.regionProfit - 1) * 100)}%.</p>
      {warOpen(sim) && (
        <p class="war-state">
          <span title="Guild members, less those on contracts, campaigns or laid up hurt">
            Free Might <b>{num(freeMight(sim))}</b> of {num(might(sim))}
          </span>
          {sim.s.run.wounded >= 1 && <span>{num(sim.s.run.wounded)} recovering</span>}
          <span title="Grows with every war and fades with time. The more you have, the more often you’re raided.">
            Notoriety <b>{Math.ceil(sim.s.run.notoriety)}</b>
          </span>
        </p>
      )}
      <Marshal />
      <Campaign />
      <PriceWar />
      {list.map((v) => (
        <Rival key={v.id} rival={v} />
      ))}
      {!warOpen(sim) && (
        <Teaser
          name="War"
          badge="war"
          need={B.warOpens}
          note="Cheaper than buying, if your guild is up to it. It also gets past a rival who won’t talk."
        />
      )}
    </>
  );
}
