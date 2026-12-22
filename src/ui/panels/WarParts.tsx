/** The war's share of the screen: the raid warning, the campaign under way, the attack planner and the marshal. */
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { B, MARSHAL, RIVALS, TACTICS, regionDef, rivalDef } from '../../data';
import type { Tactic } from '../../data/types';
import { freeMight } from '../../sim/business';
import { battleSeconds, defendersInTime, holdOdds, likelyStance, marchCost, odds, scoutRight, strengthOf, warOpen } from '../../sim/war';
import { Gold, Meter, Portrait } from '../bits';
import { act } from '../control';
import { num } from '../hooks';

const tactic = (id: Tactic) => TACTICS.find((t) => t.id === id)!;
const percent = (p: number): string => `${Math.round(p * 100)}%`;

function Scouts({ region }: { region: string }) {
  const sim = game.sim!;
  return (
    <p class="scouts">
      Scouts expect a <b>{tactic(likelyStance(sim, region)).name}</b>. They’re right {percent(scoutRight(sim))} of the time.
    </p>
  );
}

function Tactics({ chosen, pick }: { chosen: Tactic | null; pick: (t: Tactic) => void }) {
  return (
    <div class="tactics" role="group" aria-label="Tactic">
      {TACTICS.map((t) => (
        <button key={t.id} type="button" class={chosen === t.id ? 'on' : ''} aria-pressed={chosen === t.id} title={t.desc} onClick={() => pick(t.id)}>
          {t.name}
          <small>beats {tactic(t.beats).name}</small>
        </button>
      ))}
    </div>
  );
}

/** Shown on every tab while somebody is on their way. */
export function RaidBanner() {
  const sim = game.sim!;
  const raid = sim.s.run.raid;
  if (!raid) return null;
  const r = regionDef(raid.region);
  const men = defendersInTime(sim);
  const away = Object.values(sim.s.run.quests).some((q) => q.kind === 'contract');
  return (
    <section class="raid" role="alert">
      <div class="campaign-title">
        <b>
          {rivalDef(raid.rival).name} is coming for {r.name}
        </b>
        <span>{Math.ceil(raid.left / B.TPS)}s</span>
      </div>
      <Scouts region={raid.region} />
      <Tactics chosen={raid.stance} pick={(t) => act({ do: 'defend', tactic: t })} />
      <p>
        At least {num(men)} of your Might will meet {num(raid.strength)} of theirs. <b>You’d hold at least {percent(holdOdds(sim))} of the time.</b>
        {away && ' Calling off contracts frees more.'}
      </p>
    </section>
  );
}

/** The attack under way, if there is one. */
export function Campaign() {
  const war = game.sim!.s.run.war;
  if (!war) return null;
  const r = regionDef(war.region);
  const total = battleSeconds(game.sim!);
  const left = Math.ceil(war.left / B.TPS);
  return (
    <section class="price-war">
      <b>
        {tactic(war.tactic).name} on {r.name}, {num(war.might)} Might
      </b>
      <span>{left}s left</span>
      <Meter value={total - left} max={total} label={`Battle for ${r.name}`} />
    </section>
  );
}

/** Picking a tactic and how many to send, with the odds before you commit. */
export function AttackPlanner({ region }: { region: string }) {
  const sim = game.sim!;
  const free = freeMight(sim);
  const men = Math.floor(free * ui.muster);
  const cost = marchCost(sim, region);
  const can = !sim.s.run.war && men >= 1 && sim.s.run.gold >= cost;
  const rival = RIVALS.find((v) => v.id === regionDef(region).owner)!;
  return (
    <div class="planner">
      <Scouts region={region} />
      <Tactics chosen={ui.tactic} pick={(t) => setUi({ tactic: t })} />
      <div class="tactics" role="group" aria-label="How much Might to send">
        {[0.25, 0.5, 0.75, 1].map((share) => (
          <button key={share} type="button" class={ui.muster === share ? 'on' : ''} aria-pressed={ui.muster === share} onClick={() => setUi({ muster: share })}>
            {share === 1 ? 'Everyone' : percent(share)}
            <small>{num(Math.floor(free * share))}</small>
          </button>
        ))}
      </div>
      <div class="planner-go">
        <span title={`${rival.leader}’s defenders grow with every region you hold. A tactic that beats theirs counts for half as much again.`}>
          <b>Odds {percent(men >= 1 ? odds(sim, region, men, ui.tactic) : 0)}</b>
          <small>
            {num(men)} Might against {num(strengthOf(sim, region))}
          </small>
        </span>
        <button
          type="button"
          class={`region-buy ${can ? 'can' : ''}`}
          aria-disabled={!can}
          title="Supplies. Lost if the attack fails."
          onClick={() => act({ do: 'attack', region, might: men, tactic: ui.tactic }).ok && setUi({ attack: null })}
        >
          <span>March</span>
          <span class="buy-cost">
            <Gold n={cost} />
          </span>
        </button>
      </div>
    </div>
  );
}

export function Marshal() {
  const sim = game.sim!;
  if (!warOpen(sim)) return null;
  if (sim.s.run.marshal) {
    return (
      <div class="manager hired">
        <Portrait art={MARSHAL.art} size={34} />
        <span>
          <b>{MARSHAL.name}</b> meets every raid
        </span>
      </div>
    );
  }
  const can = sim.s.run.gold >= MARSHAL.cost;
  return (
    <button type="button" class={`manager steward hire ${can ? 'can' : ''}`} aria-disabled={!can} title={MARSHAL.blurb} onClick={() => act({ do: 'marshal' })}>
      <Portrait art={MARSHAL.art} size={34} />
      <span>
        Hire <b>{MARSHAL.name}</b>
        <small>Gives the orders against raids</small>
      </span>
      <span class="buy-cost">
        <Gold n={MARSHAL.cost} />
      </span>
    </button>
  );
}
