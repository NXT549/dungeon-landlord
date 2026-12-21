import { B, ZONES } from '../data';
import { game, type Speed } from '../app/game';
import { setUi, ui } from '../app/store';
import { buzz, demand, incomeRate, queueCap, ticket } from '../sim/economy';
import { guildLevel } from '../sim/heroes';
import { onDuty } from '../sim/staff';
import { act } from './control';
import { gold, num, pct } from './hooks';
import { Icon } from './Icon';
import { Tip, linesOf } from './Tip';

/** Pause, and the speeds that have been unlocked. With only one speed there's nothing to choose, so it isn't offered. */
export function Speeds() {
  const speeds: Speed[] = ([1, 2, 4] as const).filter((s) => game.canSpeed(s));
  return (
    <div class="speeds" role="group" aria-label="Game speed">
      <button
        type="button"
        class={`chip ${game.paused ? 'on' : ''}`}
        onClick={() => game.togglePause()}
        title={game.paused ? 'Play (Space)' : 'Pause (Space)'}
        aria-pressed={game.paused}
        aria-label={game.paused ? 'Play' : 'Pause'}
      >
        <Icon name={game.paused ? 'play' : 'pause'} size={13} />
      </button>
      {speeds.length > 1 &&
        speeds.map((s) => (
          <button
            type="button"
            key={s}
            class={`chip ${game.speed === s && !game.paused ? 'on' : ''}`}
            aria-pressed={game.speed === s}
            title={`${s}× speed (${s === 4 ? 3 : s})`}
            onClick={() => game.setSpeed(s)}
          >
            {s}×
          </button>
        ))}
    </div>
  );
}

export function TopBar() {
  const sim = game.sim!;
  const run = sim.s.run;
  const b = buzz(sim);
  const level = guildLevel(sim);
  const waiting = run.queue.reduce((n, p) => n + p.heroes.length, 0);
  const doorman = (sim.mods.auto.gates ?? 0) > 0;
  const autoOn = onDuty(sim, 'gates');
  const feeIndex = B.feeSteps.indexOf(run.fee);
  const setFee = (step: number): void => {
    const i = Math.max(0, Math.min(B.feeSteps.length - 1, (feeIndex < 0 ? 2 : feeIndex) + step));
    act({ do: 'fee', value: B.feeSteps[i]! }, true);
  };
  const zone = run.floors[Math.min(ui.floor, run.floors.length - 1)]!.zone;
  const buzzKind = !b.known ? 'dim' : b.side === 0 ? 'good' : 'warn';
  return (
    <header class="topbar">
      <div class="res-group">
        <Tip
          class="res res-gold"
          body={() => ({
            title: 'Gold',
            text: `About ${gold(incomeRate(sim))} a minute lately. Spend it on rooms, traps, stock and permits.`,
          })}
        >
          <span class="res-icon" aria-hidden="true">
            <Icon name="coin" size={17} />
          </span>
          <span class="res-num">{num(run.gold)}</span>
          <span class="res-name">gold</span>
        </Tip>
        <Tip
          class="res res-fame"
          body={() => ({
            title: 'Fame',
            text: `Only survivors spread it. More fame brings richer, tougher heroes and opens new floors. Never spent. Heroes are turning up at about level ${Math.round(level)}.`,
            lines: linesOf((l) => guildLevel(sim, l)),
          })}
        >
          <span class="res-icon" aria-hidden="true">
            <Icon name="fame" size={17} />
          </span>
          <span class="res-num">{num(run.fame)}</span>
          <span class="res-name">fame</span>
        </Tip>
        {(run.favours > 0 || run.unlocked['tab.guild'] !== undefined) && (
          <Tip class="res res-favour" body={() => ({ title: 'Favours', text: 'Earned from contracts. Call them in to reroll tenants, answer letters or send Kevin on holiday.' })}>
            <span class="res-icon" aria-hidden="true">
              <Icon name="favour" size={16} />
            </span>
            <span class="res-num">{num(run.favours)}</span>
            <span class="res-name">favours</span>
          </Tip>
        )}
      </div>

      <Tip
        class={`buzz buzz-${buzzKind}`}
        body={() => ({
          title: `Buzz: ${b.label}`,
          text: `${b.known ? `${pct(b.share)} of heroes have died lately. ` : 'The place is still new. '}${b.advice} The sweet spot is ${pct(b.lo)}–${pct(b.hi)}. Buzz sets how many customers come and what they’ll pay.`,
          lines: linesOf((l) => buzz(sim, l)),
        })}
      >
        <span class="buzz-dial" aria-hidden="true">
          <span class="buzz-zone" style={{ left: `${b.lo * 100}%`, width: `${(b.hi - b.lo) * 100}%` }} />
          <span class="buzz-needle" style={{ left: `${Math.min(1, b.share) * 100}%` }} />
        </span>
        <span class="buzz-label">{b.label}</span>
      </Tip>

      <div class="fee">
        <Tip
          body={() => ({
            title: 'Entry fee',
            text: `Charge more and fewer people come. Charge less and the queue grows. Your price setting is ×${run.fee}.`,
            lines: [...linesOf((l) => ticket(sim, zone, l)), { label: 'Parties a minute', op: '=', value: demand(sim) }],
          })}
        >
          <span class="fee-label">Fee</span>
          <span class="fee-num">{gold(ticket(sim, zone))}</span>
        </Tip>
        <button type="button" class="chip" onClick={() => setFee(-1)} aria-label="Lower the fee" disabled={feeIndex === 0}>
          −
        </button>
        <button type="button" class="chip" onClick={() => setFee(1)} aria-label="Raise the fee" disabled={feeIndex === B.feeSteps.length - 1}>
          +
        </button>
      </div>

      <div class="gate">
        <Tip
          body={() => ({
            title: 'The queue',
            text: `${waiting} heroes in ${run.queue.length} parties are waiting. The queue holds ${queueCap(sim)} parties; anyone else gives up and goes home.`,
          })}
        >
          <span class="gate-count">
            <Icon name="people" size={17} /> {waiting}
          </span>
        </Tip>
        {!autoOn && (
          <button type="button" class={`btn btn-primary btn-small ${waiting > 0 ? 'pulse' : ''}`} onClick={() => act({ do: 'gates' })} title="Let them in (Enter)">
            Open gates
          </button>
        )}
        {doorman && (
          <label class="toggle" title="The Doorman lets people in for you">
            <input type="checkbox" checked={run.autoGates} onChange={(e) => act({ do: 'autoGates', on: (e.target as HTMLInputElement).checked }, true)} />
            <span>Doorman</span>
          </label>
        )}
      </div>

      <div class="top-actions">
        {run.event && ui.letterLater === run.event.id && (
          <button type="button" class="chip letter-chip pulse" onClick={() => setUi({ letterLater: '' })} title="A letter is waiting">
            <Icon name="event" size={15} /> Letter
          </button>
        )}
        <button type="button" class="chip" onClick={() => setUi({ modal: 'help' })} aria-label="Help and shortcuts" title="Help (?)">
          <Icon name="help" size={16} />
        </button>
        <button type="button" class="chip" onClick={() => setUi({ modal: 'settings' })} aria-label="Settings" title="Settings">
          <Icon name="settings" size={17} />
        </button>
        {game.debug && (
          <button type="button" class="chip debug-chip" onClick={() => setUi({ modal: 'debug' })} title="Debug (D)">
            Debug
          </button>
        )}
      </div>
      <span class="sr-only">Floor {ZONES[zone]!.code}</span>
    </header>
  );
}
