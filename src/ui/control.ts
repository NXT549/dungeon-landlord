/** Key presses, and how the game's news becomes notices and sounds. */
import { game, type Speed } from '../app/game';
import { anyModal, closeTopModal } from '../app/modals';
import { goTo, notice, setUi, ui, type Picked, type Ui } from '../app/store';
import { unlockAudio, wantAudio } from '../audio/context';
import { hear } from '../audio/hear';
import { configureMusic, setMood } from '../audio/music';
import { configurePlace, setAir } from '../audio/place';
import { configureSound, play } from '../audio/sfx';
import { BUILDINGS, CALLERS, CHARTERS, EVENTS, LENDERS, LIBERTIES, OFFICERS, PATRONS, SEASONS, SEASON_TEXT, TOWNS, season, type EventId } from '../data';
import type { BadgeName } from '../render/art/Badge';
import { OFFICER_ART, PATRON_ART, STEWARD } from '../render/art/cast';
import { seenAt } from '../render/board/Land';
import { callerAt, inDays, lower, num, profit, seasonOf, sentence, spoken, the, titleOf, yearOf, type Action, type Result, type SimEvent } from '../sim';
import { faceOf } from './bits';
import { cheer } from './Cheer';
import { bundle, eventText, signed } from './say';
import { TABS } from './tabs';
import { byAsking, watchFinger } from './till';

/** Things that make no noise of their own. */
const CLICKS = new Set<Action['t']>(['hands', 'first', 'recipe', 'assign', 'order', 'policy', 'stall', 'stay', 'sign', 'decline', 'rename', 'dismiss']);

/** Runs an action and complains properly if it fails. */
export function act(a: Action): Result {
  const r = byAsking(() => game.act(a));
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
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  // Escape gets out of anything, whatever the keyboard's on.
  if (e.key === 'Escape') {
    // One thing at a time: the top dialog, then whatever's being placed, then whatever's picked.
    if (closeTopModal()) return;
    if (ui.placing) setUi({ placing: null });
    else if (ui.picked) setUi({ picked: null });
    return;
  }
  const target = e.target as HTMLElement | null;
  // Letters are for typing, if that's what somebody's doing.
  if (target?.closest('textarea, select, input:not([type="checkbox"], [type="range"])') || target?.isContentEditable) return;
  if (e.key.toLowerCase() === 'm' && !e.repeat) return hush();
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

/** A button pressed with a mouse lets go of the keyboard again, so that Space goes back to meaning pause, or the arrows to scrolling the dialog. */
function onClick(e: MouseEvent): void {
  const at = document.activeElement;
  if (e.detail === 0 || !(at instanceof HTMLElement) || !at.closest('button, a')) return;
  const dialog = at.closest('.modal')?.querySelector<HTMLElement>('.modal-body');
  if (dialog) dialog.focus({ preventScroll: true });
  else at.blur();
}

/** How soon after one press another has to come, and how near it, to be the rest of a double one. Nobody's read anything new that fast. */
const TWICE_MS = 350;
const TWICE_PX = 16;
let first: { on: WeakRef<Element> | null; at: number; x: number; y: number } | null = null;
/** A browser counts clicks. It doesn't count taps. */
let finger = false;

/**
 * The rest of a double click is for whatever the first of it was on. If that's gone, and something else is in its place, it's for nobody:
 * or two clicks on the last of the tools would buy the cloth as well, and two on whoever's at the door would shut it in their face.
 */
function onTwice(e: MouseEvent): void {
  if (e.detail === 0 || !(e.target instanceof Element)) return;
  const [el, at, x, y] = [e.target.closest('button, a, summary, .modal-back, .map'), performance.now(), e.clientX, e.clientY];
  const again = first && (finger || e.detail > 1) && at - first.at < TWICE_MS && Math.hypot(x - first.x, y - first.y) < TWICE_PX;
  if (!again) {
    first = { on: el && new WeakRef(el), at, x, y };
    return;
  }
  first!.at = at;
  if (el === (first!.on?.deref() ?? null) && !el?.hasAttribute('data-once')) return;
  e.stopPropagation();
  e.preventDefault();
  onClick(e);
}

// ---------------------------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------------------------

const SEASON_BADGE: readonly BadgeName[] = ['sheep', 'sun', 'harvest', 'frost'];
const EVENT_BADGE: Record<EventId, BadgeName> = {
  harvest: 'harvest', frost: 'frost', drought: 'sun', tax: 'war', plague: 'ill', quarantine: 'gate', embargo: 'gate', bandits: 'bandit',
  murrain: 'sheep', fire: 'fire', wedding: 'ring', fair: 'tent', mourning: 'mood',
  talk: 'mood', almanac: 'letter', ballad: 'mood', barber: 'ill', bees: 'harvest', blue: 'trade', closedshop: 'trouble', drill: 'war', foulwater: 'ill',
  ghost: 'house', goslow: 'tools', holiday: 'ring', horse: 'wagon', kingsroad: 'map', newwheat: 'harvest', philosophy: 'goal', pilgrims: 'people',
  ram: 'sheep', sleepless: 'bed', smoke: 'fuel', thistles: 'harvest', undercount: 'accounts', windows: 'house',
};
export const eventBadge = (id: EventId): BadgeName => EVENT_BADGE[id];

/** Shows somebody in, or whoever ought to be seen first. */
export const showIn = (caller: Ui['caller'] = null): void => setUi({ modal: 'caller', caller, said: null });

/** Asks first, because nothing undoes it. */
export const handOver = (name: string, run: () => void): void =>
  setUi({
    confirm: {
      title: 'Hand over the keys?',
      text: `That’ll be the end of ${name}, as far as you’re concerned. The Crown’s valuer puts a figure on it, it goes in the records, and you can take one thing with you.`,
      yes: 'Hand them over',
      run,
    },
  });

/** How many people everybody knows the names of. */
const VILLAGE = 20;

/** News that you'd want to act on, or that changes things, goes up as a notice. Anything you did yourself only makes a noise. */
function tell(e: SimEvent): void {
  const sim = game.sim;
  if (!sim) return;
  switch (e.t) {
    case 'placed':
      return play('place');
    case 'built': {
      const { name, stages, effects } = BUILDINGS[e.what];
      if (stages && e.level > stages.length) {
        cheer();
        notice('good', 'medal', `${name}: finished`, sentence(effects ?? []), 12, 'build', { group: 'great' });
        return play('charter');
      }
      if (stages) notice('good', 'medal', `${name}: ${e.level === 1 ? 'a start' : lower(stages[e.level - 2]!.name)}, done`, `Next, ${lower(stages[e.level - 1]!.name)}.`, 7, 'build', { group: 'great' });
      else notice('good', 'house', `${name} ${e.level === 1 ? 'open' : 'improved'}`, '', 4, 'build');
      return play('built');
    }
    case 'mended':
      notice('good', 'tools', `${BUILDINGS[e.what].name} open again`, '', 4, 'build');
      return play('built');
    case 'joined':
      // It's news in a village. After that, it's a sound.
      if (sim.s.settlers.length <= VILLAGE) {
        if (e.n > 1) notice('good', 'people', `${e.n} settlers have moved in`, '', 4, 'people');
        else notice('good', 'people', `${e.name} has moved in`, `They say they’re a born ${BUILDINGS[e.bent].folk}.`, 5, 'people');
      }
      return play('arrive');
    case 'master': {
      const { folk, masterpiece } = BUILDINGS[e.what];
      notice('good', { piece: e.what }, `${e.name} is a master ${folk}`, `They’ve made ${lower(masterpiece!.name)}. ${masterpiece!.text} It’s on show in the Hall.`, 12, 'people', { people: 'hall' });
      return play('goal');
    }
    case 'left':
      notice('bad', 'people', `${e.name} has left`, `Reason given: ${e.why}.`, 7, 'people', e.why === 'a better offer' ? { people: 'terms' } : undefined);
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
      notice('news', 'wagon', `A caravan from ${TOWNS[e.town].name}`, 'It’s in the square with things to sell, and money.', 7, 'trade', { trade: 'visitors' });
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
      notice('news', PATRON_ART[e.patron], `A letter from ${the(PATRONS[e.patron].name)}`, 'There’s a contract in it.', 7, 'crown', { crown: 'contracts' });
      return play('arrive');
    case 'kept':
      notice('good', PATRON_ART[e.patron], 'Contract filled', `${PATRONS[e.patron].name} paid ${num(Math.round(e.reward))} marks, and you’ve gained ${e.standing} standing.`, 7, 'crown', { crown: 'contracts' });
      return play('goal');
    case 'broken':
      notice('bad', PATRON_ART[e.patron], 'Contract broken', `${PATRONS[e.patron].name} has fined you ${num(Math.round(e.penalty))} marks and told people.`, 9, 'crown', { crown: 'contracts' });
      return play('alarm');
    case 'event': {
      const def = EVENTS[e.id];
      const text = eventText((e.saved && def.saved) || def.text, e);
      const lost = e.lost && Object.keys(e.lost).length > 0 ? ` With it went ${bundle(e.lost, (n) => num(Math.ceil(n)))}.` : '';
      const at = seenAt(sim, e.id);
      // If somebody's come about it, they'll say so themselves.
      if (!def.brings) notice(e.saved || def.tone === 'good' ? 'good' : def.tone === 'bad' ? 'bad' : 'news', eventBadge(e.id), def.name, text + lost, 12, e.id === 'fire' ? 'build' : undefined, at === undefined ? undefined : { map: true, picked: { k: 'hex', at } });
      return play(def.tone === 'good' ? 'arrive' : 'alarm');
    }
    case 'eventOver': {
      // A good thing is missed soon enough without anybody saying so, and people have always just stopped talking about something.
      const { name, tone, weight } = EVENTS[e.id];
      return e.id === 'talk' || (tone === 'good' && weight === 0) ? undefined : notice('news', eventBadge(e.id), `Over: ${lower(name)}`, '', 5);
    }
    case 'omen':
      notice('news', eventBadge(e.id), `${EVENTS[e.id].name}, by the look of it`, EVENTS[e.id].omen, 12, 'trade');
      return play('arrive');
    case 'caller': {
      const { name, urgent } = CALLERS[e.id];
      const c = callerAt(sim, e.id);
      // Hardly anybody is worth stopping the clock for. The rest can wait outside, and say how long.
      if (urgent) showIn(e.id);
      else notice('news', faceOf(sim, e), `At the door: ${spoken(name, e)}`, c && `They’ll wait ${inDays(sim, c.until)}.`, 8, undefined, { modal: 'caller', caller: e.id, said: null });
      return play(urgent ? 'alarm' : 'knock');
    }
    case 'answered': {
      if (e.late) notice('news', faceOf(sim, e), 'They gave up waiting', [e.says, ...e.upshots.map((u) => `${u.text}.`)].join(' '), 9);
      else setUi({ modal: 'caller', caller: null, said: e });
      const bad = e.upshots.filter((u) => u.tone === 'bad').length;
      const good = e.upshots.filter((u) => u.tone === 'good').length;
      return play(good > bad ? 'coin' : bad > good ? 'lose' : 'click');
    }
    case 'liberty':
      notice('good', 'key', `${LIBERTIES[e.id].name}: it’s yours`, sentence(LIBERTIES[e.id].effects), 7, 'crown', { crown: 'charters' });
      return play('goal');
    case 'seated':
      return play('arrive');
    case 'unseated': {
      const { name, post } = OFFICERS[e.id];
      if (e.unpaid) notice('bad', OFFICER_ART[e.id], `${name} has left`, `Nobody had been paid for days. You’ve no ${lower(post)}.`, 10, 'people', { people: 'hall' });
      return play(e.unpaid ? 'lose' : 'click');
    }
    case 'friend': {
      const { id, name, boon, thanks } = PATRONS[e.patron];
      const to = { crown: 'contracts', patron: id } as const;
      if (e.on) notice('good', PATRON_ART[id], `${name} thinks well of you`, `“${thanks}” ${sentence(boon)}`, 12, 'crown', to);
      else notice('bad', PATRON_ART[id], `${name} has cooled towards you`, `That’s the end of this: ${lower(sentence(boon))}`, 9, 'crown', to);
      return play(e.on ? 'goal' : 'lose');
    }
    case 'resolved':
      if (e.kept) notice('good', STEWARD, `Resolution kept: ${lower(titleOf(e))}`, `I’ve crossed it off, twice. That’s ${num(e.marks)} marks and ${e.standing} standing.`, 9);
      else notice('news', STEWARD, `Not kept: ${lower(titleOf(e))}`, 'I’ve torn the page out. It was only a resolution.', 9);
      return play(e.kept ? 'goal' : 'click');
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
      cheer();
      setUi({ modal: 'charter' });
      return play('charter');
    case 'goal':
      notice('good', 'goal', `Done: ${e.title}`, e.reward > 0 ? `The Crown has sent ${num(e.reward)} marks, to encourage you.` : '', 6);
      return play('goal');
    case 'season': {
      const n = seasonOf(sim.s.tick);
      const last = sim.s.ledger.past.at(-1);
      const came = last ? `${SEASONS[season(last.n)]} came to ${signed(profit(last.book))} marks.` : '';
      // Nobody needs telling twice what a winter is.
      const text = yearOf(sim.s.tick) === 1 ? `${SEASON_TEXT[n]} ${came}` : came;
      return notice('news', SEASON_BADGE[n]!, SEASONS[n], text, 8, 'accounts', { accounts: 'books', books: 'seasons' });
    }
    case 'won':
      cheer();
      setUi({ modal: 'won' });
      return play('win');
    case 'over':
      if (e.how === 'given') cheer();
      setUi({ modal: 'over' });
      return play(e.how === 'given' ? 'win' : 'lose');
  }
}

/** How often the band looks up to see how it's going. */
const LISTEN_MS = 2000;
let heard = -LISTEN_MS;

/** Keeps the sound in step with the settings, the music with the news, and the sea with the weather. */
function tune(): void {
  const { mute, sound, volume, music, musicVolume, place, placeVolume } = game.settings;
  wantAudio(!mute && (sound || music || place));
  configureSound(!mute && sound, volume);
  configureMusic(!mute && music, musicVolume);
  configurePlace(!mute && place, placeVolume);
  if (performance.now() - heard < LISTEN_MS) return;
  heard = performance.now();
  setMood(game.sim && game.alerts(game.sim)[0]?.how === 3 ? 'lean' : 'home');
  setAir(hear(game.sim, game.moving));
}

/** Not a sound, or all of it back again. */
function hush(): void {
  const mute = !game.settings.mute;
  game.updateSettings({ mute });
  unlockAudio();
  notice('news', 'mood', mute ? 'Not a sound' : 'As you were', mute ? 'Press M to have it back.' : '', 2.5);
}

let wired = false;

export function wireControls(): void {
  if (wired) return;
  wired = true;
  addEventListener('keydown', onKey);
  addEventListener('click', onTwice, { capture: true });
  addEventListener('click', onClick);
  addEventListener(
    'pointerdown',
    (e) => {
      finger = e.pointerType !== 'mouse';
      unlockAudio();
    },
    { capture: true },
  );
  watchFinger();
  game.onEvents((events) => events.forEach(tell));
  tune();
  game.subscribe(tune);
}
