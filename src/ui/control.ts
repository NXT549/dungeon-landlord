/** Key presses, and how the game's news becomes notices and sounds. */
import { game, type Speed } from '../app/game';
import { anyModal, closeTopModal } from '../app/modals';
import { goTo, notice, setUi, ui, type Picked } from '../app/store';
import { unlockAudio, wantAudio } from '../audio/context';
import { configureMusic, setMood } from '../audio/music';
import { configureSound, play } from '../audio/sfx';
import { BUILDINGS, CHARTERS, EVENTS, LENDERS, PATRONS, SEASONS, SEASON_TEXT, TOWNS } from '../data';
import type { BadgeName } from '../render/art/Badge';
import { lower, num, seasonOf, the, yearOf, type Action, type Result, type SimEvent } from '../sim';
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

function setSpeed(speed: Speed): void {
  game.setSpeed(speed);
  play('click');
}

export function togglePause(): void {
  game.togglePause();
  play('click');
}

/** Faster, or after the fastest, back to the slowest. */
export function shift(): void {
  game.shift();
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
    if (!e.repeat) togglePause();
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

/** How many people everybody knows the names of. */
const VILLAGE = 20;

/** News that you'd want to act on, or that changes things, goes up as a notice. Anything you did yourself only makes a noise. */
function tell(e: SimEvent): void {
  const sim = game.sim;
  if (!sim) return;
  switch (e.t) {
    case 'placed':
      return play('place');
    case 'built':
      notice('good', 'house', `${BUILDINGS[e.what].name} ${e.level === 1 ? 'open' : 'improved'}`, '', 4, 'build');
      return play('built');
    case 'mended':
      notice('good', 'tools', `${BUILDINGS[e.what].name} open again`, '', 4, 'build');
      return play('built');
    case 'joined':
      // It's news in a village. After that, it's a sound.
      if (sim.s.settlers.length <= VILLAGE) notice('good', 'people', e.n === 1 ? `${e.name} has moved in` : `${e.n} settlers have moved in`, '', 4, 'people');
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
      const text = eventText((e.saved && def.saved) || def.text, e);
      const lost = e.lost && Object.keys(e.lost).length > 0 ? ` With it went ${bundle(e.lost, (n) => num(Math.ceil(n)))}.` : '';
      if (def.choices) setUi({ modal: 'question' });
      else notice(e.saved || def.tone === 'good' ? 'good' : def.tone === 'bad' ? 'bad' : 'news', eventBadge(e.id), def.name, text + lost, 12, e.id === 'fire' ? 'build' : undefined);
      return play(def.tone === 'good' ? 'arrive' : 'alarm');
    }
    case 'eventOver':
      return notice('news', eventBadge(e.id), `Over: ${lower(EVENTS[e.id].name)}`, '', 5);
    case 'borrowed':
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
      // Nobody needs telling twice what a winter is.
      const n = seasonOf(sim.s.tick);
      return yearOf(sim.s.tick) === 1 ? notice('news', SEASON_BADGE[n]!, SEASONS[n], SEASON_TEXT[n], 8) : undefined;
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
  setMood(game.sim && game.alerts(game.sim)[0]?.how === 3 ? 'lean' : 'home');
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
