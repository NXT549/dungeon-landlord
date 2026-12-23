/** Key presses, and how the game's news becomes notices and sounds. */
import { game, type Speed } from '../app/game';
import { anyModal, closeTopModal } from '../app/modals';
import { goTo, notice, setUi, ui, type Picked } from '../app/store';
import { unlockAudio, wantAudio } from '../audio/context';
import { configureMusic, setMood } from '../audio/music';
import { configureSound, play } from '../audio/sfx';
import { BUILDINGS, CHARTERS, EVENTS, GOODS, LENDERS, PATRONS, SEASONS, SEASON_TEXT, TOWNS } from '../data';
import type { BadgeName } from '../render/art/Badge';
import { alerts, lower, num, plural, seasonOf, the, type Action, type Result, type SimEvent } from '../sim';
import { bundle } from './say';
import { TABS } from './tabs';

/** Things that make no noise of their own. */
const CLICKS = new Set<Action['t']>(['hands', 'first', 'recipe', 'assign', 'order', 'policy', 'stall', 'stay', 'sign', 'decline', 'rename', 'answer']);

/** Runs an action and complains properly if it fails. */
export function act(a: Action): Result {
  const r = game.act(a);
  if (!r.ok) {
    notice('error', 'trouble', r.why, '', 3.5);
    play('error');
  } else if (CLICKS.has(a.t)) play('click');
  return r;
}

export function setSpeed(speed: Speed): void {
  game.setSpeed(speed);
  play('click');
}

/** Opens somebody's file, or a building's, or a hex's. */
export function pick(picked: Picked | null): void {
  setUi({ picked, placing: null, map: true });
}

// ---------------------------------------------------------------------------------------------
// Keys
// ---------------------------------------------------------------------------------------------

function onKey(e: KeyboardEvent): void {
  unlockAudio();
  const target = e.target as HTMLElement | null;
  if (target?.closest('input, textarea, select') || target?.isContentEditable) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    // One thing at a time: the top dialog, then whatever's being placed, then whatever's picked.
    if (closeTopModal()) return;
    if (ui.placing) setUi({ placing: null });
    else if (ui.picked) setUi({ picked: null });
    return;
  }
  if (!game.sim || anyModal()) return;
  if (e.key === ' ') {
    // Space presses whatever the keyboard is on, if it's on anything.
    if (target?.closest('button, a')) return;
    e.preventDefault();
    if (!e.repeat) game.togglePause();
    return;
  }
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '3') return setSpeed(Number(k) as Speed);
  const tab = TABS.find((t) => t.id[0] === k);
  if (tab) goTo(tab.id);
  else if (k === '?') setUi({ modal: 'help' });
}

/** A button pressed with a mouse lets go of the keyboard again, so that Space goes back to meaning pause. */
function onClick(e: MouseEvent): void {
  const at = document.activeElement;
  if (e.detail > 0 && at instanceof HTMLElement && at.closest('button, a')) at.blur();
}

// ---------------------------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------------------------

const SEASON_BADGE: readonly BadgeName[] = ['sheep', 'sun', 'harvest', 'frost'];
const EVENT_BADGE: Record<string, BadgeName> = {
  harvest: 'harvest', frost: 'frost', drought: 'sun', tax: 'war', plague: 'ill', quarantine: 'gate', embargo: 'gate', bandits: 'bandit',
  murrain: 'sheep', fire: 'fire', wedding: 'ring', fair: 'tent', refugees: 'people', mourning: 'mood',
};
export const eventBadge = (id: string): BadgeName => EVENT_BADGE[id] ?? 'letter';

/** An event's text with the names filled in. */
export const eventText = (text: string, e: { town?: keyof typeof TOWNS; what?: keyof typeof BUILDINGS }): string =>
  text.replace('{town}', e.town ? TOWNS[e.town].name : 'A town').replace('{building}', e.what ? lower(BUILDINGS[e.what].name) : 'kitchen');

function tell(e: SimEvent): void {
  const sim = game.sim;
  if (!sim) return;
  switch (e.t) {
    case 'placed':
      return play('place');
    case 'built': {
      const { name, text } = BUILDINGS[e.what];
      notice('good', 'house', e.level === 1 ? `${name} open` : `${name} improved`, e.level === 1 ? text : 'It gets through more than it did.', 5, 'build');
      return play('built');
    }
    case 'mended':
      notice('good', 'tools', `${BUILDINGS[e.what].name} mended`, 'It’s open again, and smells of smoke.', 4, 'build');
      return play('built');
    case 'joined':
      notice('good', 'people', e.n === 1 ? `${e.name} has moved in` : `${e.n} settlers have moved in`, e.n === 1 ? '' : `${e.name} and ${plural(e.n - 1, 'other')}.`, 4, 'people');
      return play('arrive');
    case 'left':
      notice('bad', 'people', `${e.name} has left`, `Reason given: ${e.why}.`, 7, 'people');
      return play('lose');
    case 'died':
      notice('bad', 'mood', `${e.name} has died`, `It was ${e.why}.`, 9, 'people');
      return play('lose');
    case 'sold':
      return e.auto ? undefined : play('coin');
    case 'bought':
      return e.auto ? undefined : play('spend');
    case 'spent':
      return play('spend');
    case 'visitor':
      notice('news', 'wagon', `A caravan from ${TOWNS[e.town].name}`, 'It’s in the square with things to sell, and money.', 7, 'trade');
      return play('caravan');
    case 'visitorLeft':
      return;
    case 'sent':
      notice('news', 'wagon', `Off to ${TOWNS[e.town].name}`, `It’s ${plural(TOWNS[e.town].days, 'day')} each way, mule permitting.`, 4, 'trade');
      return play('caravan');
    case 'back': {
      const took = `It took ${num(Math.round(e.took))} marks${e.spent > 0 ? ` and spent ${num(Math.round(e.spent))}` : ''}.`;
      const load = Object.values(e.load).some((n) => n >= 1) ? ` It brought back ${bundle(e.load, (n) => num(Math.round(n)))}.` : '';
      if (e.robbed) notice('bad', 'bandit', `Robbed on the way to ${TOWNS[e.town].name}`, `${took}${load} Guards would have helped.`, 9, 'trade');
      else notice('good', 'wagon', `Back from ${TOWNS[e.town].name}`, took + load, 7, 'trade');
      return play(e.robbed ? 'alarm' : 'coin');
    }
    case 'offer':
      notice('news', 'letter', `A letter from ${the(PATRONS[e.patron].name)}`, 'There’s a contract in it.', 7, 'crown');
      return play('arrive');
    case 'kept':
      notice('good', 'medal', 'Contract filled', `${PATRONS[e.patron].name} paid ${num(Math.round(e.reward))} marks, and you’ve gained ${e.standing} standing.`, 7, 'crown');
      return play('goal');
    case 'broken':
      notice('bad', 'letter', 'Contract broken', `${PATRONS[e.patron].name} has fined you ${num(Math.round(e.penalty))} marks and told people.`, 9, 'crown');
      return play('alarm');
    case 'event': {
      const def = EVENTS[e.id];
      // Whoever wants an answer is shown in, and the clock stops while they talk.
      if (def.choices) setUi({ modal: 'question' });
      else notice(def.tone === 'good' ? 'good' : def.tone === 'bad' ? 'bad' : 'news', eventBadge(e.id), def.name, eventText(def.text, e), 12, e.id === 'fire' ? 'build' : undefined);
      return play(def.tone === 'good' ? 'arrive' : 'alarm');
    }
    case 'eventOver':
      return notice('news', eventBadge(e.id), `Over: ${lower(EVENTS[e.id].name)}`, 'Things are as usual, whatever that was.', 5);
    case 'borrowed':
      notice('news', 'coin', `${num(Math.round(e.amount))} marks from ${the(LENDERS[e.lender].name)}`, 'It’s in the treasury. It isn’t yours.', 5, 'accounts');
      return play('coin');
    case 'repaid':
      notice('good', 'coin', 'Loan paid off', `${LENDERS[e.lender].name} wish you well, and would lend again.`, 6, 'accounts');
      return play('goal');
    case 'defaulted':
      notice('bad', 'coin', 'The bailiffs have been', `${LENDERS[e.lender].name} helped themselves from the stores${e.short > 0 ? ` and are still ${num(Math.round(e.short))} marks short` : ''}. Nobody will lend to you for a year.`, 12, 'accounts');
      return play('alarm');
    case 'overdrawn':
      notice('bad', 'trouble', 'The treasury is empty', 'Nothing can be bought until it isn’t. Sell something, soon.', 12, 'accounts');
      return play('alarm');
    case 'solvent':
      return notice('good', 'coin', 'Back in credit', 'The Crown has put its pen down.', 6, 'accounts');
    case 'charter':
      if (!CHARTERS[e.rank + 1]) return;
      setUi({ modal: 'charter' });
      return play('charter');
    case 'goal':
      notice('good', 'goal', `Done: ${e.title}`, e.reward > 0 ? `The Crown has sent ${num(e.reward)} marks, to encourage you.` : '', 6);
      return play('goal');
    case 'season': {
      const n = seasonOf(sim.s.tick);
      return notice('news', SEASON_BADGE[n]!, SEASONS[n], SEASON_TEXT[n], 8);
    }
    case 'won':
      setUi({ modal: 'won' });
      return play('win');
    case 'over':
      setUi({ modal: 'over' });
      return play('lose');
  }
}

/** How often the band looks up to see how it's going. */
const LISTEN_MS = 2000;
let heard = 0;

/** Keeps the sound in step with the settings, and the music with the news. */
function tune(): void {
  const { sound, volume, music, musicVolume } = game.settings;
  wantAudio(sound || music);
  configureSound(sound, volume);
  configureMusic(music, musicVolume);
  if (Date.now() - heard < LISTEN_MS) return;
  heard = Date.now();
  setMood(game.sim && alerts(game.sim)[0]?.how === 3 ? 'lean' : 'home');
}

let wired = false;

export function wireControls(): void {
  if (wired) return;
  wired = true;
  addEventListener('keydown', onKey);
  addEventListener('click', onClick);
  addEventListener('pointerdown', () => unlockAudio(), { capture: true });
  game.onEvents((events) => events.forEach(tell));
  tune();
  game.subscribe(tune);
}

/** What a good is called, with its amount, in the middle of a sentence. */
export const amount = (good: keyof typeof GOODS, n: number): string => `${num(n)} ${lower(GOODS[good].name)}`;
