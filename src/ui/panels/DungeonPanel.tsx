/** The quest board: choose a bounty, post quests on your floors, and buy them monsters and traps. */
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { B, BOUNTIES, BUSINESSES, CLERK } from '../../data';
import type { BusinessDef } from '../../data/types';
import { buyCount, costOf, cycleSeconds, freeMight, isOpen, might, owned, payout } from '../../sim/business';
import { nextSlotAt, questSlots, questsActive, trapCost } from '../../sim/quests';
import type { Line } from '../../sim/types';
import { Gold } from '../bits';
import { act } from '../control';
import { num } from '../hooks';
import { Icon } from '../Icon';
import { breakdown, BuyModes, Cycle, DeedBand, DeedPicture, earnedToOpen, Hire, Hired, NextMark, PageHead, Teaser } from './parts';

/** The clerk: hired once, then every posted quest repeats. */
function Clerk() {
  const sim = game.sim!;
  if (sim.s.run.clerk) return <Hired who={CLERK}>reposts every quest</Hired>;
  if (!BUSINESSES.some((b) => b.floor && owned(sim, b.id) > 0)) return null;
  return <Hire who={CLERK} can={sim.s.run.gold >= CLERK.cost} does="Reposts quests for you" hire={() => act({ do: 'clerk' })} wide />;
}

function Floor({ b }: { b: BusinessDef }) {
  const sim = game.sim!;
  const floor = b.floor!;
  const have = owned(sim, b.id);
  const quest = sim.s.run.quests[b.id];
  const n = buyCount(sim, b.id, ui.buy);
  const cost = costOf(sim, b.id, n);
  const canBuy = sim.s.run.gold >= cost;
  const seconds = cycleSeconds(sim, b);
  const lines: Line[] = [];
  const pay = have > 0 ? payout(sim, b, lines) : 0;
  const traps = sim.s.run.traps[b.id] ?? 0;
  const trap = trapCost(sim, b);
  const full = questsActive(sim) >= questSlots(sim);
  const short = freeMight(sim) < floor.might;
  const bounty = BOUNTIES.find((x) => x.id === quest?.bounty);
  const label = quest?.kind === 'contract' ? 'Guild contract' : `Public quest, ${bounty?.name.toLowerCase()}`;
  const tap = (): void => void act({ do: 'tap', biz: b.id });
  return (
    <article class={`biz floor ${have === 0 ? 'unbought' : ''}`} style={{ '--c': b.color }}>
      <DeedBand b={b} have={have} seconds={seconds} />
      <DeedPicture b={b} have={have} tap={tap} label={`Hurry the quest on ${b.name}, monster level ${have}`} />
      <div class="biz-main">
        <Cycle b={b} tap={tap} title={quest ? breakdown(lines) : b.blurb} words={!quest}>
          {quest ? <Gold n={pay} sign="+" /> : have === 0 ? b.blurb : 'No quest posted'}
        </Cycle>
        <NextMark have={have} what="Monster level" />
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
              <span class={`quest-tag ${quest.kind}`}>
                <Icon name={quest.kind === 'contract' ? 'swords' : 'star'} size={14} /> {label}
              </span>
              <button type="button" class="chip-btn" onClick={() => act({ do: 'recall', floor: b.id })}>
                Call off
              </button>
            </>
          ) : (
            <>
              <button type="button" class={`quest-btn ${full ? '' : 'can'}`} aria-disabled={full} onClick={() => act({ do: 'quest', floor: b.id, kind: 'public', bounty: ui.bounty })}>
                <Icon name="star" size={14} /> Public quest
                <small>Renown and custom</small>
              </button>
              <button
                type="button"
                class={`quest-btn ${full || short ? '' : 'can'}`}
                aria-disabled={full || short}
                onClick={() => act({ do: 'quest', floor: b.id, kind: 'contract', bounty: ui.bounty })}
              >
                <Icon name="swords" size={14} /> Send the guild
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
            <Icon name="spikes" size={16} /> <b>Traps {traps}</b> +{Math.round(traps * B.trapBonus * 100)}% takings
          </span>
          <button type="button" class={`chip-btn ${sim.s.run.gold >= trap ? 'can' : ''}`} aria-disabled={sim.s.run.gold < trap} onClick={() => act({ do: 'trap', floor: b.id })}>
            Add traps <Gold n={trap} />
          </button>
        </div>
      )}
    </article>
  );
}

export function DungeonHead() {
  const sim = game.sim!;
  const nextSlot = nextSlotAt(sim);
  return (
    <PageHead page="dungeon" title="The Dungeon">
      {questsActive(sim)} of {questSlots(sim)} quests posted. {nextSlot !== null && `One more at ${nextSlot} Renown.`}
    </PageHead>
  );
}

export function DungeonPanel() {
  const sim = game.sim!;
  const floors = BUSINESSES.filter((b) => b.floor);
  const locked = floors.find((b) => !isOpen(sim, b.id));
  const bounty = BOUNTIES.find((x) => x.id === ui.bounty)!;
  return (
    <>
      <BuyModes />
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
      {floors.map((b) => isOpen(sim, b.id) && <Floor key={b.id} b={b} />)}
      {locked && (
        <Teaser
          name={locked.name}
          b={locked}
          need={earnedToOpen(locked)}
          note={`Opens once you’ve earned ${num(earnedToOpen(locked) ?? 0)} gold.`}
        />
      )}
    </>
  );
}
