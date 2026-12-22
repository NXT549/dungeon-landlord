/** Key presses, and how game events become toasts and sounds. */
import { game } from '../app/game';
import { setUi, toast, ui, type Screen } from '../app/store';
import { unlockAudio, wantAudio } from '../audio/context';
import { configureMusic, setMood } from '../audio/music';
import { configureSound, play } from '../audio/sfx';
import { BUSINESSES, CLERK, LAYERS, MARSHAL, TACTICS, TERRAIN_BONUS, achievementDef, bizDef, layerDef, perkDef, regionDef, rivalDef } from '../data';
import type { LayerId } from '../data/types';
import type { Action } from '../sim/actions';
import { available, layerOpen, managed, type BuyMode } from '../sim/business';
import { rivalsOpen } from '../sim/rivals';
import type { Result, Sim, SimEvent } from '../sim/types';
import { num } from './hooks';
import { anyModal, closeTopModal } from './modalStack';

/** Runs an action and complains properly if it fails. */
export function act(a: Action): Result {
  const r = game.act(a);
  if (!r.ok) {
    toast('error', r.why, '', 2.5);
    play('error');
  } else if (a.do === 'tap') play('click');
  return r;
}

export const BUY_MODES: { id: BuyMode; label: string }[] = [
  { id: 1, label: '×1' },
  { id: 10, label: '×10' },
  { id: 'next', label: 'Next' },
  { id: 'max', label: 'Max' },
];

/** The tabs that are open, in order. */
export const openScreens = (sim: Sim): Screen[] => [...LAYERS.map((l) => l.id).filter((id) => layerOpen(sim, id)), ...(rivalsOpen(sim) ? (['rivals'] as const) : [])];

/** The tab on show: the chosen one, unless a new or loaded game hasn't opened it. */
export const shownLayer = (sim: Sim): Screen => (openScreens(sim).includes(ui.layer) ? ui.layer : 'inn');

function onKey(e: KeyboardEvent): void {
  unlockAudio();
  const target = e.target as HTMLElement | null;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    closeTopModal();
    return;
  }
  if (!game.sim || anyModal()) return;
  const k = e.key.toLowerCase();
  const biz = BUSINESSES.filter((b) => b.layer === shownLayer(game.sim!) && available(game.sim!, b))[Number(k) - 1];
  if (biz) act({ do: 'tap', biz: biz.id });
  else if (k === 'b') setUi({ buy: BUY_MODES[(BUY_MODES.findIndex((m) => m.id === ui.buy) + 1) % BUY_MODES.length]!.id });
  else if (k === 't') {
    const open = openScreens(game.sim);
    setUi({ tab: 'panel', layer: open[(open.indexOf(shownLayer(game.sim)) + 1) % open.length]! });
  } else if (k === 'm') setUi({ view: ui.view === 'home' ? 'kingdom' : 'home' });
  else if (k === '?') setUi({ modal: 'help' });
}

/** What to do first in a district that has just opened. */
const OPENED: Record<LayerId, string> = {
  inn: '',
  town: 'Buy a market stall. It helps the stew.',
  guild: 'Recruit knights. They run errands and add Might.',
  dungeon: 'Open the cellar, then post a quest.',
};

function onEvents(events: SimEvent[]): void {
  const sim = game.sim;
  if (!sim) return;
  for (const e of events) {
    switch (e.t) {
      case 'paid':
        // Staffed bars pay all the time. Only the ones you pour yourself make a noise.
        if (!managed(sim, e.biz)) play('coin');
        break;
      case 'bought':
        // A steward shops all the time, quietly.
        if (!e.auto) play('buy');
        break;
      case 'hired': {
        const b = bizDef(e.biz);
        toast('info', `${b.manager!.name} starts today`, `${b.name} now runs itself.`, 4);
        play('hire');
        break;
      }
      case 'steward': {
        const who = layerDef(e.layer).steward!;
        toast('info', `${who.name} starts today`, 'Levels now buy themselves.', 4);
        play('hire');
        break;
      }
      case 'quest':
        toast('info', 'Quest done', `${bizDef(e.floor).name} is waiting for another.`, 3);
        play('quest');
        break;
      case 'clerk':
        toast('info', `${CLERK.name} starts today`, 'Quests now repost themselves.', 4);
        play('hire');
        break;
      case 'trap':
        play('buy');
        break;
      case 'willing': {
        const r = regionDef(e.region);
        toast('info', `${rivalDef(r.owner).leader} gives in`, `${r.name} is ready to sell.`, 5);
        play('unlock');
        break;
      }
      case 'pricewar':
        play('march');
        break;
      case 'buyout': {
        const r = regionDef(e.region);
        toast('milestone', `${r.name} is yours`, TERRAIN_BONUS[r.terrain].desc, 5);
        play('win');
        break;
      }
      case 'province':
        toast('unlock', `${rivalDef(e.rival).name} is yours`, 'Everything earns double.', 6);
        play('win');
        break;
      case 'march':
        play('march');
        break;
      case 'battle':
      case 'defence': {
        const r = regionDef(e.region);
        const theirs = TACTICS.find((t) => t.id === e.theirs)!.name;
        const title = e.t === 'battle' ? (e.won ? `${r.name} is taken` : `Beaten back from ${r.name}`) : e.won ? `${r.name} held` : `${r.name} is lost`;
        toast(e.won ? 'milestone' : 'error', title, `They tried a ${theirs}.`, 6);
        play(e.won ? 'win' : 'lose');
        break;
      }
      case 'raid':
        toast('error', `Raid on ${regionDef(e.region).name}`, `${rivalDef(e.rival).name} is on the way. Give your orders.`, 8);
        play('raid');
        break;
      case 'marshal':
        toast('info', `${MARSHAL.name} starts today`, 'Raids get their orders without you.', 4);
        play('hire');
        break;
      case 'achievement':
        toast('goal', `Achievement: ${achievementDef(e.id).name}`, achievementDef(e.id).desc, 4);
        play('goal');
        break;
      case 'perk':
        toast('info', perkDef(e.id).name, 'Yours, for every reign from now on.', 4);
        play('unlock');
        break;
      case 'abdicate':
        setUi({ modal: 'throne', throne: 'perks', layer: 'inn', view: 'home', tab: 'panel', attack: null, region: null });
        toast('milestone', 'A new reign', `+${num(e.crowns)} Crowns. Spend some.`, 6);
        play('abdicate');
        break;
      case 'crowned':
        setUi({ modal: 'crowned' });
        play('crowned');
        break;
      case 'upgrade':
        play('buy');
        break;
      case 'milestone':
        toast('milestone', `${e.at} × ${bizDef(e.biz).name}`, e.what, 3);
        play('milestone');
        break;
      case 'layer':
        toast('milestone', `${e.at} of everything`, `The whole ${layerDef(e.layer).name.toLowerCase()} earns double.`, 5);
        play('unlock');
        break;
      case 'unlock':
        // New improvements simply appear in their list; a new business is worth announcing.
        if (e.key === 'war') {
          toast('unlock', 'You can go to war', 'Attack a bordering region on the Rivals tab.', 6);
          play('unlock');
        } else if (e.key === 'rivals') {
          toast('unlock', 'Your rivals have noticed you', 'Buy them out on the Rivals tab.', 6);
          play('unlock');
        } else if (e.key.startsWith('biz.')) {
          const b = bizDef(e.key.slice(4));
          const district = b.layer !== 'inn' && BUSINESSES.find((x) => x.layer === b.layer) === b;
          toast('unlock', district ? `The ${layerDef(b.layer).name} is open` : `New: ${e.name}`, district ? OPENED[b.layer] : e.what, 5);
          play('unlock');
        }
        break;
      case 'goal':
        toast('goal', `Done: ${e.title}`, `+${num(e.reward)} gold`, 3);
        play('goal');
        break;
    }
  }
}

/** Keeps the sound in step with the settings, and the music with the news. */
function tune(): void {
  const { sound, volume, music, musicVolume } = game.settings;
  wantAudio(sound || music);
  configureSound(sound, volume);
  configureMusic(music, musicVolume);
  const run = game.sim?.s.run;
  setMood(run && (run.war || run.raid) ? 'war' : 'home');
}

let wired = false;

export function wireControls(): void {
  if (wired) return;
  wired = true;
  addEventListener('keydown', onKey);
  addEventListener('pointerdown', () => unlockAudio(), { capture: true });
  game.onEvents(onEvents);
  tune();
  game.subscribe(tune);
}
