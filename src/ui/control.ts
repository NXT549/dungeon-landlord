/**
 * What taps on the map and key presses do, and how game events become toasts and sounds.
 */
import { game } from '../app/game';
import { setUi, toast, ui, type Tab } from '../app/store';
import { play, unlockAudio, configureSound } from '../audio/sfx';
import { fixtureDef } from '../data';
import { mapInput } from '../render/scene';
import { anyModal, closeTopModal } from './modalStack';
import { hasPile } from '../sim/rooms';
import type { Action } from '../sim/actions';
import type { Result, SimEvent } from '../sim/types';

/** Runs an action and complains properly if it fails. */
export function act(a: Action, quiet = false): Result {
  const r = game.act(a);
  if (!r.ok) {
    toast('error', r.why, '', 3.5);
    play('error');
  } else if (!quiet) play('click');
  return r;
}

export function selectFloor(floor: number): void {
  const n = game.sim?.s.run.floors.length ?? 1;
  setUi({ floor: Math.max(0, Math.min(n - 1, floor)), cell: -1, tool: ui.tool?.kind === 'move' ? null : ui.tool });
}

export function openTab(tab: Tab): void {
  const unlocked = game.sim?.s.run.unlocked[`tab.${tab}`] !== undefined;
  if (!unlocked) return;
  setUi({ tab, sheet: true, cell: -1 });
}

function tapCell(cell: number): void {
  const sim = game.sim;
  if (!sim) return;
  unlockAudio();
  const floor = ui.floor;
  const tool = ui.tool;
  if (tool?.kind === 'dig') {
    if (act({ do: 'dig', floor, cell }, true).ok) play('build');
    return;
  }
  if (tool?.kind === 'build') {
    const room = sim.s.run.floors[floor]!.rooms[cell]!;
    // Tapping a room that already has something in it shows it, rather than complaining.
    if (room.fix && room.fix !== tool.fix) {
      setUi({ cell });
      return;
    }
    if (act({ do: 'build', floor, cell, fix: tool.fix }, true).ok) {
      play('build');
      // One counter and one fountain is usually enough; traps come in sets.
      if (fixtureDef(tool.fix).kind !== 'trap') setUi({ tool: null, cell });
    }
    return;
  }
  if (tool?.kind === 'move') {
    if (cell === tool.from) {
      setUi({ tool: null });
      return;
    }
    if (act({ do: 'move', floor, from: tool.from, to: cell }, true).ok) {
      play('build');
      setUi({ tool: null, cell });
    }
    return;
  }
  if (tool?.kind === 'hire') {
    if (act({ do: 'hire', applicant: tool.applicant, floor, cell }, true).ok) {
      play('door');
      setUi({ tool: null, cell });
    }
    return;
  }
  const room = sim.s.run.floors[floor]!.rooms[cell]!;
  if (hasPile(room)) {
    act({ do: 'collect', floor, cell }, true);
    play('coin');
  }
  setUi({ cell: ui.cell === cell && !hasPile(room) ? -1 : cell });
}

function tapGate(): void {
  unlockAudio();
  if (act({ do: 'gates' }, true).ok) play('door');
}

const TAB_KEYS: Record<string, Tab> = { b: 'build', t: 'tenants', s: 'shop', u: 'upgrades', g: 'guild', l: 'ledger', c: 'collections' };

function onKey(e: KeyboardEvent): void {
  unlockAudio();
  const target = e.target as HTMLElement | null;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (closeTopModal()) return;
    if (ui.tool) setUi({ tool: null });
    else if (ui.cell >= 0) setUi({ cell: -1 });
    else setUi({ sheet: false });
    return;
  }
  if (!game.sim || anyModal()) return;
  const k = e.key.toLowerCase();
  if (k === ' ') {
    e.preventDefault();
    game.togglePause();
  } else if (k === '1') game.setSpeed(1);
  else if (k === '2') game.setSpeed(2);
  else if (k === '3') game.setSpeed(4);
  else if (k === 'pageup' || k === 'arrowup') {
    if (k === 'arrowup' && !e.shiftKey) return;
    e.preventDefault();
    selectFloor(ui.floor - 1);
  } else if (k === 'pagedown' || k === 'arrowdown') {
    if (k === 'arrowdown' && !e.shiftKey) return;
    e.preventDefault();
    selectFloor(ui.floor + 1);
  } else if (k === '?') setUi({ modal: 'help' });
  else if (k === 'enter') tapGate();
  else if (TAB_KEYS[k]) openTab(TAB_KEYS[k]);
  else if (k === 'd' && game.debug) setUi({ modal: ui.modal === 'debug' ? null : 'debug' });
}

/** What the player should hear about. Spatial sounds only for the floor on screen. */
function onEvents(events: SimEvent[]): void {
  const sim = game.sim;
  if (!sim) return;
  const floorOf = (party: number): number => sim.s.run.parties.find((p) => p.id === party)?.floor ?? -1;
  // Unlocks often arrive in bunches: one toast per kind, not one each.
  const unlocks = events.filter((e): e is Extract<SimEvent, { t: 'unlock' }> => e.t === 'unlock');
  if (unlocks.length > 0) {
    play('unlock');
    const groups: [string, string, string][] = [
      ['tab.', 'New: ', ''],
      ['fixture.', 'New to build: ', 'new things to build'],
      ['upgrade.', 'New permit: ', 'new permits in Upgrades'],
      ['item.', 'New stock: ', 'new items for the shop'],
      ['', '', 'new things'],
    ];
    const seen = new Set<string>();
    for (const [prefix, one, many] of groups) {
      const list = unlocks.filter((e) => !seen.has(e.key) && e.key.startsWith(prefix));
      for (const e of list) seen.add(e.key);
      if (list.length === 0) continue;
      if (prefix === 'tab.' || list.length === 1) for (const e of list) toast('unlock', `${one}${e.name}`, e.what, prefix === 'tab.' ? 7 : 5);
      else toast('unlock', `${list.length} ${many}`, list.map((e) => e.name).join(', '), 6);
    }
  }
  for (const e of events) {
    switch (e.t) {
      case 'goal':
        toast('goal', 'Done', e.title, 5);
        play('goal');
        break;
      case 'achievement':
        toast('achievement', `Achievement: ${e.name}`, '', 6);
        play('unlock');
        break;
      case 'curio':
        if (e.fresh) toast('curio', `Found a curio: ${e.name}`, 'It’s in your Collections.', 6);
        break;
      case 'letter':
        play('letter');
        setUi({ letterLater: '' });
        break;
      case 'legend':
        if (e.what === 'arrive') {
          toast('legend', `${sim.s.run.legend.name} is here`, 'He’s a little stronger every visit. Keep an eye on the Guild Board.', 5);
          play('kevin');
        } else if (e.what === 'door') {
          play('kevin');
        }
        break;
      case 'floor':
        toast('floor', 'A new floor is open', 'Ride the lift down to see it.', 6);
        play('unlock');
        break;
      case 'level':
        play('level');
        break;
      case 'gold':
        if (e.floor === ui.floor && e.n > 0) play('coin');
        break;
      case 'hit':
        if (floorOf(e.party) === ui.floor && e.how !== 'miss' && e.how !== 'heal') play('hit');
        break;
      case 'die':
        if (e.floor === ui.floor) play('die');
        break;
      case 'trap':
        if (e.floor === ui.floor && e.how === 'fire') play('trap');
        break;
      default:
        break;
    }
  }
}

let wired = false;

export function wireControls(): void {
  if (wired) return;
  wired = true;
  mapInput.tap = tapCell;
  mapInput.gate = tapGate;
  addEventListener('keydown', onKey);
  addEventListener('pointerdown', () => unlockAudio(), { capture: true });
  game.onEvents(onEvents);
  configureSound(game.settings.sound, game.settings.volume);
  game.subscribe(() => configureSound(game.settings.sound, game.settings.volume));
}
