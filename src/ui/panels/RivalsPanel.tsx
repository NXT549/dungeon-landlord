/** The five rivals: what they hold, how they bargain, and which of their regions you can go after. */
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { B, REGIONS, RIVALS, TERRAIN_BONUS, regionDef } from '../../data';
import type { RegionDef, RivalDef } from '../../data/types';
import { freeMight, might } from '../../sim/business';
import { feeOf, holdingOut, holds, priceOf, reachable, regionsOf, snub } from '../../sim/rivals';
import { warOpen } from '../../sim/war';
import { Gold, Meter } from '../bits';
import { act } from '../control';
import { num } from '../hooks';
import { Teaser } from './parts';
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
      <span class="region-name">
        <b>{r.name}</b>
        <small>{TERRAIN_BONUS[r.terrain].desc}</small>
        {near && stubborn && (
          <small>
            Then <Gold n={price} /> to buy.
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
          {marching ? 'Marching' : 'Attack'}
        </button>
      )}
      {planning && <AttackPlanner region={r.id} />}
    </div>
  );
}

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
        <h3>{rival.name}</h3>
        <span title="Regions you’ve taken from them">
          {theirs.length - left.length} of {theirs.length} yours
        </span>
      </header>
      {left.length === 0 ? (
        <p>Bought out. Everything earns ×{B.provinceProfit} for it.</p>
      ) : (
        <>
          <p>
            <b>{rival.leader}.</b> {rival.habit}
          </p>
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

export function RivalsPanel() {
  const sim = game.sim!;
  const held = sim.s.run.regions.length;
  // Those you can deal with first, the beaten last.
  const rank = (v: RivalDef): number => {
    const left = regionsOf(v.id).filter((r) => !holds(sim, r.id));
    return left.length === 0 ? 2 : left.some((r) => reachable(sim, r.id)) ? 0 : 1;
  };
  const list = RIVALS.filter((v) => v.id !== 'you').sort((a, b) => rank(a) - rank(b));
  return (
    <>
      <div class="inn-head">
        <div>
          <h2>Rivals</h2>
          <small>
            You hold {held + 1} of {REGIONS.length} regions. Each one you buy raises everything you earn by {Math.round((B.regionProfit - 1) * 100)}%.
          </small>
        </div>
      </div>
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
      {!warOpen(sim) && <Teaser name="War" need={B.warOpens} note="Cheaper than buying, if your guild is up to it. It also gets past a rival who won’t talk." />}
    </>
  );
}
