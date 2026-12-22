/** The business side of the screen: Mort's next job, one district's businesses and their improvements. */
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { B, BUSINESSES, MORT, bizDef, layerDef } from '../../data';
import type { BusinessDef, LayerId } from '../../data/types';
import {
  available,
  buyCount,
  costOf,
  cycleSeconds,
  isOpen,
  layerOpen,
  managed,
  might,
  milestoneAt,
  milestonesPassed,
  milestoneText,
  owned,
  payout,
  rateOf,
} from '../../sim/business';
import { currentGoal, openUpgrades, progressOf } from '../../sim/progress';
import { rivalsOpen } from '../../sim/rivals';
import { stewardReady } from '../../sim/steward';
import type { Line } from '../../sim/types';
import { DungeonPanel } from './DungeonPanel';
import { RivalsPanel } from './RivalsPanel';
import { RaidBanner } from './WarParts';
import { breakdown, CycleFill, earnedToOpen, Teaser } from './parts';
import { BizIcon, Gold, Meter, Portrait } from '../bits';
import { act, BUY_MODES, shownLayer } from '../control';
import { num } from '../hooks';

/** What a town business does for the inn, in words. */
function boostText(b: BusinessDef, have: number): string {
  const { target, per } = b.boost!;
  const who = target === 'inn' ? 'The whole inn' : bizDef(target).name;
  const each = `${Math.round(per * 100)}% each`;
  return have > 0 ? `${who}: +${num(Math.round(per * have * 100))}% pay (${each})` : `${who}: +${each}`;
}

function Business({ b }: { b: BusinessDef }) {
  const sim = game.sim!;
  const have = owned(sim, b.id);
  const auto = managed(sim, b.id);
  const n = buyCount(sim, b.id, ui.buy);
  const cost = costOf(sim, b.id, n);
  const canBuy = sim.s.run.gold >= cost;
  const marks = milestonesPassed(have);
  const prev = marks === 0 ? 0 : milestoneAt(marks - 1);
  const next = milestoneAt(marks);
  const seconds = cycleSeconds(sim, b);
  const lines: Line[] = [];
  const pay = payout(sim, b, lines);
  const idle = !auto && have > 0 && sim.s.run.timers[b.id] === undefined;
  const tap = (): void => void act({ do: 'tap', biz: b.id });
  const m = b.manager;
  return (
    <article class={`biz ${have === 0 ? 'unbought' : ''}`} style={{ '--c': b.color }}>
      <button type="button" class={`biz-icon ${idle ? 'idle' : ''}`} onClick={tap} aria-label={`${b.verb}: ${b.name}, you own ${have}`}>
        {b.icon ? <BizIcon icon={b.icon} /> : <Portrait art={b.art!} size={52} />}
        <span class="biz-owned">{have}</span>
      </button>
      <div class="biz-main">
        <div class="biz-title">
          <h3>{b.name}</h3>
          <span class="biz-time">{seconds < 0.3 ? 'non-stop' : `every ${seconds < 10 ? Number(seconds.toFixed(1)) : Math.round(seconds)}s`}</span>
        </div>
        <button type="button" class="cycle" onClick={tap} tabIndex={-1} aria-hidden="true" title={have > 0 ? breakdown(lines) : b.blurb}>
          <CycleFill b={b} />
          <span class="cycle-text">{have === 0 ? b.blurb : seconds < 0.3 ? <><Gold n={pay / seconds} /> a second</> : <Gold n={pay} sign="+" />}</span>
        </button>
        <div class="biz-mark">
          <Meter value={have - prev} max={next - prev} label={`${have} of ${next} towards ${milestoneText(marks)}`} />
          <span>
            {next}: <b>{milestoneText(marks)}</b>
          </span>
        </div>
      </div>
      <button type="button" class={`buy ${canBuy ? 'can' : ''}`} aria-disabled={!canBuy} onClick={() => act({ do: 'buy', biz: b.id, mode: ui.buy })}>
        <span class="buy-n">Buy {n}</span>
        <span class="buy-cost">
          <Gold n={cost} />
        </span>
      </button>
      {b.boost && <p class="biz-boost">{boostText(b, have)}</p>}
      {b.might && (
        <p class="biz-boost">
          +{num(b.might)} Might each{have > 0 && `, ${num(b.might * have * B.milestoneProfit ** Math.floor(marks / 2))} in all`}
        </p>
      )}
      {m && (auto ? (
        <div class="manager hired">
          <Portrait art={m.art} size={34} />
          <span>
            <b>{m.name}</b> runs this
          </span>
        </div>
      ) : (
        have > 0 && (
          <button
            type="button"
            class={`manager hire ${sim.s.run.gold >= m.cost ? 'can' : ''}`}
            aria-disabled={sim.s.run.gold < m.cost}
            title={m.blurb}
            onClick={() => act({ do: 'hire', biz: b.id })}
          >
            <Portrait art={m.art} size={34} />
            <span>
              Hire <b>{m.name}</b>, {m.title}
              <small>Runs it for you</small>
            </span>
            <span class="buy-cost">
              <Gold n={m.cost} />
            </span>
          </button>
        )
      ))}
    </article>
  );
}

/** The district's steward: offered once everything has a manager, then an on/off switch. */
function Steward({ layer }: { layer: LayerId }) {
  const sim = game.sim!;
  const who = layerDef(layer).steward;
  const on = sim.s.run.stewards[layer];
  if (!who || (on === undefined && !stewardReady(sim, layer))) return null;
  const can = on !== undefined || sim.s.run.gold >= who.cost;
  return (
    <button
      type="button"
      class={`steward ${on === undefined ? `manager hire ${can ? 'can' : ''}` : on ? 'manager hired' : 'manager hire'}`}
      aria-disabled={!can}
      aria-pressed={on}
      title={`${who.blurb}\nBuys a level whenever it costs under ${Math.round(B.stewardShare * 100)}% of your gold. Doesn’t shop while you’re away.`}
      onClick={() => act({ do: 'steward', layer })}
    >
      <Portrait art={who.art} size={34} />
      <span>
        {on === undefined ? (
          <>
            Hire <b>{who.name}</b>, {who.title}
            <small>Buys levels for you</small>
          </>
        ) : (
          <>
            <b>{who.name}</b> {on ? 'is buying levels' : 'is waiting'}
            <small>{on ? 'Tap to stop' : 'Tap to start again'}</small>
          </>
        )}
      </span>
      {on === undefined && (
        <span class="buy-cost">
          <Gold n={who.cost} />
        </span>
      )}
    </button>
  );
}

function Goal() {
  const sim = game.sim!;
  const g = currentGoal(sim);
  if (!g) return null;
  const p = progressOf(sim, g.done);
  return (
    <section class="goal">
      <Portrait art={MORT} size={48} />
      <div>
        <div class="goal-title">
          <b>{g.title}</b>
          <span class="goal-reward">
            <Gold n={g.reward} sign="+" />
          </span>
        </div>
        <p>{g.hint}</p>
        <Meter value={p.have} max={p.need} label={g.title} />
      </div>
    </section>
  );
}

function Improvements({ layer }: { layer: LayerId | 'war' }) {
  const sim = game.sim!;
  const list = openUpgrades(sim).filter((u) => u.layer === layer);
  if (list.length === 0) return null;
  return (
    <section class="improvements">
      <h2>Improvements</h2>
      {list.slice(0, 5).map((u) => {
        const can = sim.s.run.gold >= u.cost;
        return (
          <button key={u.id} type="button" class={`improvement ${can ? 'can' : ''}`} aria-disabled={!can} title={u.blurb} onClick={() => act({ do: 'upgrade', id: u.id })}>
            <span>
              <b>{u.name}</b>
              <small>{u.desc}</small>
            </span>
            <span class="buy-cost">
              <Gold n={u.cost} />
            </span>
          </button>
        );
      })}
    </section>
  );
}

/** Each district's heading line, and what's still to come after it. */
function District({ layer }: { layer: LayerId }) {
  const sim = game.sim!;
  const here = BUSINESSES.filter((b) => b.layer === layer && available(sim, b));
  const open = here.filter((b) => isOpen(sim, b.id));
  const locked = here.find((b) => !isOpen(sim, b.id));
  const rate = here.reduce((n, b) => n + (managed(sim, b.id) ? rateOf(sim, b) : 0), 0);
  const staff = rate > 0 ? `Staff bring in ${num(rate)} gold a second` : 'Nobody works here but you';
  const firstOf = (id: LayerId): BusinessDef | undefined => BUSINESSES.find((b) => b.layer === id);
  return (
    <>
      <div class="inn-head">
        <div>
          <h2>{layerDef(layer).title}</h2>
          <small>{layer === 'guild' ? `${staff}. Might: ${num(might(sim))}.` : staff}</small>
        </div>
        <div class="buy-modes" role="group" aria-label="How many to buy">
          {BUY_MODES.map((m) => (
            <button key={m.id} type="button" class={ui.buy === m.id ? 'on' : ''} aria-pressed={ui.buy === m.id} onClick={() => setUi({ buy: m.id })}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <Steward layer={layer} />
      {open.map((b) => (
        <Business key={b.id} b={b} />
      ))}
      {locked && <Teaser name={locked.name} need={earnedToOpen(locked)} note={`Opens once you’ve earned ${num(earnedToOpen(locked) ?? 0)} gold.`} />}
      {layer === 'inn' && !locked && !layerOpen(sim, 'town') && <Teaser name="The Town" need={earnedToOpen(firstOf('town'))} note="Market, smithy, apothecary and bank. Each one is good for the inn." />}
      {layer === 'town' && !layerOpen(sim, 'guild') && <Teaser name="The Guild" need={earnedToOpen(firstOf('guild'))} note="Adventurers for hire. They run errands and add Might." />}
      {layer === 'guild' && !layerOpen(sim, 'dungeon') && <Teaser name="The Dungeon" need={earnedToOpen(firstOf('dungeon'))} note="Your dungeon, reopened. Post quests on its floors." />}
    </>
  );
}

export function BusinessPanel() {
  const sim = game.sim!;
  const layer = shownLayer(sim);
  return (
    <div class="inn">
      <RaidBanner />
      <Goal />
      {layer === 'rivals' ? (
        <>
          <RivalsPanel />
          <Improvements layer="war" />
        </>
      ) : (
        <>
          {layer === 'dungeon' ? <DungeonPanel /> : <District layer={layer} />}
          {layer === 'dungeon' && !rivalsOpen(sim) && <Teaser name="Rivals" need={B.rivalsOpen} note="Five businesses hold the rest of the map. They’ll notice you." />}
          <Improvements layer={layer} />
          <p class="foot">
            Every {B.milestoneEvery} more past {B.milestones.at(-1)} is another milestone.
          </p>
        </>
      )}
    </div>
  );
}
