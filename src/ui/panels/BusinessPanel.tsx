/** The business side of the screen: Mort's next job, one district's businesses and their improvements. */
import { game } from '../../app/game';
import { ui, type Screen } from '../../app/store';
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
  milestonesPassed,
  owned,
  payout,
  rateOf,
} from '../../sim/business';
import { currentGoal, openUpgrades, progressOf } from '../../sim/progress';
import { rivalsOpen } from '../../sim/rivals';
import { stewardReady, thrifty } from '../../sim/steward';
import type { Line, Sim } from '../../sim/types';
import { DungeonHead, DungeonPanel } from './DungeonPanel';
import { RivalsHead, RivalsPanel } from './RivalsPanel';
import { RaidBanner } from './WarParts';
import { breakdown, BuyModes, Cycle, DeedBand, DeedPicture, earnedToOpen, Hire, Hired, NextMark, PageHead, Teaser } from './parts';
import { Bust, Gold, Meter, Subject } from '../bits';
import { act, shownLayer } from '../control';
import { num } from '../hooks';
import { Icon } from '../Icon';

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
  const seconds = cycleSeconds(sim, b);
  const lines: Line[] = [];
  const pay = payout(sim, b, lines);
  const tap = (): void => void act({ do: 'tap', biz: b.id });
  const m = b.manager;
  return (
    <article class={`biz ${have === 0 ? 'unbought' : ''}`} style={{ '--c': b.color }}>
      <DeedBand b={b} have={have} seconds={seconds} />
      <DeedPicture
        b={b}
        have={have}
        idle={!auto && have > 0 && sim.s.run.timers[b.id] === undefined}
        tap={tap}
        label={`${b.verb}: ${b.name}, you own ${have}`}
      />
      <div class="biz-main">
        <Cycle b={b} tap={tap} title={have > 0 ? breakdown(lines) : b.blurb} words={have === 0}>
          {have === 0 ? b.blurb : seconds < 0.3 ? <><Gold n={pay / seconds} />/s</> : <Gold n={pay} sign="+" />}
        </Cycle>
        <NextMark have={have} what="Own" />
      </div>
      <button type="button" class={`buy ${canBuy ? 'can' : ''}`} aria-disabled={!canBuy} onClick={() => act({ do: 'buy', biz: b.id, mode: ui.buy })}>
        <span class="buy-n">Buy {n}</span>
        <span class="buy-cost">
          <Gold n={cost} />
        </span>
      </button>
      {b.boost && (
        <p class="biz-boost">
          <Icon name="up" size={13} /> {boostText(b, have)}
        </p>
      )}
      {b.might && (
        <p class="biz-boost">
          <Icon name="swords" size={14} /> +{num(b.might)} Might each
          {have > 0 && `, ${num(b.might * have * B.milestoneProfit ** Math.floor(milestonesPassed(have) / 2))} in all`}
        </p>
      )}
      {m && auto && <Hired who={m}>runs this</Hired>}
      {m && !auto && have > 0 && (
        <Hire who={m} can={sim.s.run.gold >= m.cost} does="Runs it for you" hire={() => act({ do: 'hire', biz: b.id })} />
      )}
    </article>
  );
}

/** The district's steward: offered once everything has a manager, then an on/off switch. */
function Steward({ layer }: { layer: LayerId }) {
  const sim = game.sim!;
  const who = layerDef(layer).steward;
  const on = sim.s.run.stewards[layer];
  if (!who || (on === undefined && !stewardReady(sim, layer))) return null;
  const toggle = (): void => void act({ do: 'steward', layer });
  const share = `${Math.round(B.stewardThrift * 100)}% of what comes in`;
  const thrift = thrifty(sim)
    ? `You hold enough regions to be saving for the next, so all the stewards together spend at most ${share}.`
    : `Once you’ve taken ${B.stewardThriftAfter} regions, all the stewards together spend at most ${share}, so you can save for the next.`;
  if (on === undefined) return <Hire who={who} can={sim.s.run.gold >= who.cost} does="Buys levels for you" hire={toggle} wide />;
  return (
    <button
      type="button"
      class={`manager steward ${on ? 'hired' : 'hire'}`}
      aria-pressed={on}
      title={`${who.blurb}\nBuys a level whenever it costs under ${Math.round(B.stewardShare * 100)}% of your gold. Doesn’t shop while you’re away.\n${thrift}`}
      onClick={toggle}
    >
      <Bust art={who.art} />
      <span>
        <b>{who.name}</b> {on ? 'is buying levels' : 'is waiting'}
        <small>{on ? (thrifty(sim) ? 'Leaving you most of the takings. Tap to stop' : 'Tap to stop') : 'Tap to start again'}</small>
      </span>
      <span class={`switch ${on ? 'on' : ''}`} aria-hidden="true" />
    </button>
  );
}

/** Mort's next job, off the top of the pile. */
function Goal() {
  const sim = game.sim!;
  const g = currentGoal(sim);
  if (!g) return null;
  const p = progressOf(sim, g.done);
  return (
    <section class="goal">
      <Bust art={MORT} size={72} />
      <div>
        <small class="goal-from">Mort would like you to</small>
        <h3>{g.title}</h3>
        <p>{g.hint}</p>
        <Meter value={p.have} max={p.need} label={g.title} />
      </div>
      <span class="goal-reward" title="What it pays when it’s done">
        <small>Reward</small>
        <Gold n={g.reward} />
      </span>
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
            <Subject effect={u.effects[0]} layer={layer} />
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

const staffPay = (sim: Sim, layer: LayerId): number =>
  BUSINESSES.reduce((n, b) => n + (b.layer === layer && available(sim, b) && managed(sim, b.id) ? rateOf(sim, b) : 0), 0);

/** The top of whichever page is open. */
function Head({ page }: { page: Screen }) {
  const sim = game.sim!;
  if (page === 'rivals') return <RivalsHead />;
  if (page === 'dungeon') return <DungeonHead />;
  const rate = staffPay(sim, page);
  return (
    <PageHead page={page} title={layerDef(page).title}>
      {rate > 0 ? `Staff bring in ${num(rate)} gold a second` : 'Nobody works here but you'}
    </PageHead>
  );
}

/** A district's businesses, and what's still to come after them. */
function District({ layer }: { layer: LayerId }) {
  const sim = game.sim!;
  const here = BUSINESSES.filter((b) => b.layer === layer && available(sim, b));
  const locked = here.find((b) => !isOpen(sim, b.id));
  const firstOf = (id: LayerId): BusinessDef | undefined => BUSINESSES.find((b) => b.layer === id);
  return (
    <>
      <BuyModes />
      <Steward layer={layer} />
      {here.map((b) => isOpen(sim, b.id) && <Business key={b.id} b={b} />)}
      {locked && (
        <Teaser
          name={locked.name}
          b={locked}
          need={earnedToOpen(locked)}
          note={`Opens once you’ve earned ${num(earnedToOpen(locked) ?? 0)} gold.`}
        />
      )}
      {layer === 'inn' && !locked && !layerOpen(sim, 'town') && (
        <Teaser
          name="The Town"
          badge="town"
          need={earnedToOpen(firstOf('town'))}
          note="Market, smithy, apothecary and bank. Each one is good for the inn."
        />
      )}
      {layer === 'town' && !layerOpen(sim, 'guild') && (
        <Teaser
          name="The Guild"
          badge="guild"
          need={earnedToOpen(firstOf('guild'))}
          note="Adventurers for hire. They run errands and add Might."
        />
      )}
      {layer === 'guild' && !layerOpen(sim, 'dungeon') && (
        <Teaser
          name="The Dungeon"
          badge="dungeon"
          need={earnedToOpen(firstOf('dungeon'))}
          note="Your dungeon, reopened. Post quests on its floors."
        />
      )}
    </>
  );
}

export function BusinessPanel() {
  const sim = game.sim!;
  const layer = shownLayer(sim);
  return (
    <div class="inn">
      <RaidBanner />
      <Head page={layer} />
      <Goal />
      {layer === 'rivals' ? (
        <>
          <RivalsPanel />
          <Improvements layer="war" />
        </>
      ) : (
        <>
          {layer === 'dungeon' ? <DungeonPanel /> : <District layer={layer} />}
          {layer === 'dungeon' && !rivalsOpen(sim) && (
            <Teaser
              name="Rivals"
              badge="rivals"
              need={B.rivalsOpen}
              note="Five businesses hold the rest of the map. They’ll notice you."
            />
          )}
          <Improvements layer={layer} />
          <p class="foot">
            Every {B.milestoneEvery} more past {B.milestones.at(-1)} is another milestone.
          </p>
        </>
      )}
    </div>
  );
}
