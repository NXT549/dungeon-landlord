/** The quest board: choose a bounty, post quests on your floors, and buy them monsters and traps. */
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { B, BOUNTIES, BUSINESSES, CLERK } from '../../data';
import type { BusinessDef } from '../../data/types';
import { buyCount, costOf, cycleSeconds, freeMight, isOpen, milestoneAt, milestonesPassed, milestoneText, might, owned, payout } from '../../sim/business';
import { nextSlotAt, questSlots, questsActive, trapCost } from '../../sim/quests';
import type { Line } from '../../sim/types';
import { Gold, Meter, Portrait } from '../bits';
import { act, BUY_MODES } from '../control';
import { num } from '../hooks';
import { breakdown, CycleFill, earnedToOpen, Teaser } from './parts';

/** The clerk: hired once, then every posted quest repeats. */
function Clerk() {
  const sim = game.sim!;
  if (sim.s.run.clerk) {
    return (
      <div class="manager hired">
        <Portrait art={CLERK.art} size={34} />
        <span>
          <b>{CLERK.name}</b> reposts every quest
        </span>
      </div>
    );
  }
  if (!BUSINESSES.some((b) => b.floor && owned(sim, b.id) > 0)) return null;
  const can = sim.s.run.gold >= CLERK.cost;
  return (
    <button type="button" class={`manager steward hire ${can ? 'can' : ''}`} aria-disabled={!can} title={CLERK.blurb} onClick={() => act({ do: 'clerk' })}>
      <Portrait art={CLERK.art} size={34} />
      <span>
        Hire <b>{CLERK.name}</b>, {CLERK.title}
        <small>Reposts quests for you</small>
      </span>
      <span class="buy-cost">
        <Gold n={CLERK.cost} />
      </span>
    </button>
  );
}

function Floor({ b }: { b: BusinessDef }) {
  const sim = game.sim!;
  const floor = b.floor!;
  const have = owned(sim, b.id);
  const quest = sim.s.run.quests[b.id];
  const n = buyCount(sim, b.id, ui.buy);
  const cost = costOf(sim, b.id, n);
  const canBuy = sim.s.run.gold >= cost;
  const marks = milestonesPassed(have);
  const prev = marks === 0 ? 0 : milestoneAt(marks - 1);
  const next = milestoneAt(marks);
  const seconds = cycleSeconds(sim, b);
  const lines: Line[] = [];
  const pay = have > 0 ? payout(sim, b, lines) : 0;
  const traps = sim.s.run.traps[b.id] ?? 0;
  const trap = trapCost(sim, b);
  const full = questsActive(sim) >= questSlots(sim);
  const short = freeMight(sim) < floor.might;
  const bounty = BOUNTIES.find((x) => x.id === (quest?.bounty ?? ui.bounty))!;
  const label = quest ? (quest.kind === 'contract' ? 'Guild contract' : `Public quest, ${bounty.name.toLowerCase()}`) : 'No quest posted';
  return (
    <article class={`biz floor ${have === 0 ? 'unbought' : ''}`} style={{ '--c': b.color }}>
      <button type="button" class="biz-icon" onClick={() => act({ do: 'tap', biz: b.id })} aria-label={`Hurry the quest on ${b.name}, monster level ${have}`}>
        <Portrait art={b.art!} size={52} />
        <span class="biz-owned">{have}</span>
      </button>
      <div class="biz-main">
        <div class="biz-title">
          <h3>{b.name}</h3>
          <span class="biz-time">{seconds < 0.3 ? 'non-stop' : `${seconds < 10 ? Number(seconds.toFixed(1)) : Math.round(seconds)}s`}</span>
        </div>
        <button type="button" class="cycle" onClick={() => act({ do: 'tap', biz: b.id })} tabIndex={-1} aria-hidden="true" title={quest ? breakdown(lines) : b.blurb}>
          <CycleFill b={b} />
          <span class="cycle-text">{quest ? <Gold n={pay} sign="+" /> : have === 0 ? b.blurb : 'Waiting for a quest'}</span>
        </button>
        <div class="biz-mark">
          <Meter value={have - prev} max={next - prev} label={`Monster level ${have} of ${next} towards ${milestoneText(marks)}`} />
          <span>
            {next}: <b>{milestoneText(marks)}</b>
          </span>
        </div>
      </div>
      <button type="button" class={`buy ${canBuy ? 'can' : ''}`} aria-disabled={!canBuy} onClick={() => act({ do: 'buy', biz: b.id, mode: ui.buy })}>
        <span class="buy-n">{have === 0 ? 'Open' : `Buy ${n}`}</span>
        <span class="buy-cost">
          <Gold n={cost} />
        </span>
      </button>
      {have > 0 && (
        <div class="quest-row">
          {quest ? (
            <>
              <span class={`quest-tag ${quest.kind}`}>{label}</span>
              <button type="button" class="chip-btn" onClick={() => act({ do: 'recall', floor: b.id })}>
                Call off
              </button>
            </>
          ) : (
            <>
              <button type="button" class={`quest-btn ${full ? '' : 'can'}`} aria-disabled={full} onClick={() => act({ do: 'quest', floor: b.id, kind: 'public', bounty: ui.bounty })}>
                Public quest
                <small>Renown and custom</small>
              </button>
              <button
                type="button"
                class={`quest-btn ${full || short ? '' : 'can'}`}
                aria-disabled={full || short}
                onClick={() => act({ do: 'quest', floor: b.id, kind: 'contract', bounty: ui.bounty })}
              >
                Send the guild
                <small>
                  ×{B.contractPay} gold, needs {num(floor.might)} Might
                </small>
              </button>
            </>
          )}
        </div>
      )}
      {have > 0 && (
        <div class="trap-row">
          <span>
            <b>Traps {traps}</b> +{Math.round(traps * B.trapBonus * 100)}% takings
          </span>
          <button type="button" class={`chip-btn ${sim.s.run.gold >= trap ? 'can' : ''}`} aria-disabled={sim.s.run.gold < trap} onClick={() => act({ do: 'trap', floor: b.id })}>
            Add traps <Gold n={trap} />
          </button>
        </div>
      )}
    </article>
  );
}

export function DungeonPanel() {
  const sim = game.sim!;
  const floors = BUSINESSES.filter((b) => b.floor);
  const open = floors.filter((b) => isOpen(sim, b.id));
  const locked = floors.find((b) => !isOpen(sim, b.id));
  const nextSlot = nextSlotAt(sim);
  const bounty = BOUNTIES.find((x) => x.id === ui.bounty)!;
  return (
    <>
      <div class="inn-head">
        <div>
          <h2>The Dungeon</h2>
          <small>
            {questsActive(sim)} of {questSlots(sim)} quests posted. {nextSlot !== null && `One more at ${nextSlot} Renown.`}
          </small>
        </div>
        <div class="buy-modes" role="group" aria-label="How many to buy">
          {BUY_MODES.map((m) => (
            <button key={m.id} type="button" class={ui.buy === m.id ? 'on' : ''} aria-pressed={ui.buy === m.id} onClick={() => setUi({ buy: m.id })}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div class="bounty-row">
        <span>Public quest bounty</span>
        <div class="buy-modes" role="group" aria-label="Public quest bounty">
          {BOUNTIES.map((x) => (
            <button key={x.id} type="button" class={ui.bounty === x.id ? 'on' : ''} aria-pressed={ui.bounty === x.id} onClick={() => setUi({ bounty: x.id })}>
              {x.name}
            </button>
          ))}
        </div>
        <small>
          {bounty.desc} Free Might: {num(freeMight(sim))} of {num(might(sim))}.
        </small>
      </div>
      <Clerk />
      {open.map((b) => (
        <Floor key={b.id} b={b} />
      ))}
      {locked && <Teaser name={locked.name} need={earnedToOpen(locked)} note={`Opens once you’ve earned ${num(earnedToOpen(locked) ?? 0)} gold.`} />}
    </>
  );
}
