/** What's said over the board: the one thing that matters most, with the rest behind it, and news as it comes in. */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { dropNotice, goTo, setUi, ui, type Ui } from '../app/store';
import { B, BUILDINGS, GOALS, type Condition } from '../data';
import { Badge, type BadgeName } from '../render/art/Badge';
import { STEWARD } from '../render/art/cast';
import { Masterpiece } from '../render/art/masterpieces';
import { canPetition, heyday, hint, num, progress, titleOf, valuation, wanting, type Alert, type Fix, type Need, type Sim } from '../sim';
import { Bust, Meter, faceOf } from './bits';
import { eventBadge, pick, showIn, togglePause } from './control';
import { Icon } from './Icon';
import { groupFor } from './pages/Build';
import { headway, seasonText, soFar } from './say';
import { Tip } from './Tip';

const MARKS: [starts: string, badge: BadgeName][] = [
  ['broke', 'coin'], ['losing', 'coin'], ['caller', 'people'], ['liberty', 'key'], ['omen', 'letter'], ['food', 'food'], ['fuel', 'fuel'], ['ready', 'letter'], ['contract', 'letter'], ['loan', 'coin'], ['skint', 'food'], ['homeless', 'bed'],
  ['beds', 'bed'], ['hurt', 'fire'], ['without', 'trade'], ['full', 'house'], ['nobody', 'people'], ['idle', 'people'], ['tools', 'tools'], ['charter', 'crown'], ['wages', 'coin'],
];
const HOW = { 0: 'Next', 1: 'Worth knowing', 2: 'Trouble', 3: 'Urgent' } as const;

/** Where on a page an alert sends you, if it isn't about anything in particular. */
const ALSO: Record<string, Partial<Ui>> = {
  loan: { accounts: 'loans' }, broke: { accounts: 'loans' }, losing: { accounts: 'books' }, charter: { crown: 'charters' }, homeless: { group: 'homes' }, beds: { group: 'homes' },
  nobody: { people: 'work' }, skint: { people: 'terms' }, wages: { people: 'terms' },
};
const mark = (a: Alert) => MARKS.find(([starts]) => a.id.startsWith(starts));

/** Whoever it's about, if it's somebody at the door. */
const callerIn = (sim: Sim, a: Alert) => sim.s.callers.find((c) => a.id === `caller-${c.id}`);
/** Things that won't wait for ever, and come before anything that's only a good idea. */
const waits = (a: Alert): boolean => a.how > 1 || /^(caller|liberty|omen|ready|charter)/.test(a.id);

/** Goes to wherever something would be put right. Anybody who has one of them already knows what it is, and is handed the pencil. */
function see(sim: Sim, fix: Fix): void {
  if (fix.k === 'build') {
    const { what } = fix;
    goTo('build', { group: BUILDINGS[what].group, deed: what, errand: what, ...(sim.s.buildings.some((b) => b.what === what) ? { placing: what, map: true } : {}) });
  } else if ('good' in fix) goTo('trade', { trade: 'market', good: fix.good });
  else pick({ k: 'building', id: fix.id });
}

/** Where on its page a goal's got on with. */
const COUNTED: Record<string, Partial<Ui>> = {
  sales: { trade: 'market' }, orders: { trade: 'market' }, stalls: { trade: 'stalls' }, caravans: { trade: 'towns' }, kept: { crown: 'contracts' }, improved: { people: 'work' },
};
function partOf(c: Condition): Partial<Ui> {
  if ('rank' in c || 'liberties' in c) return { crown: 'charters' };
  if ('household' in c || 'officer' in c || 'seat' in c || 'shown' in c) return { people: 'hall' };
  if ('stock' in c) return { trade: 'market', good: c.stock };
  if ('count' in c) return COUNTED[c.count] ?? {};
  const group = groupFor(c);
  return group ? { group, deed: null } : {};
}

function follow(sim: Sim, a: Alert): void {
  const kind = mark(a)?.[0] ?? '';
  if (kind === 'caller') showIn(callerIn(sim, a)?.id);
  else if (kind === 'liberty') setUi({ modal: 'liberty' });
  else if (a.fix) see(sim, a.fix);
  else if (a.building !== undefined) pick({ k: 'building', id: a.building });
  else if (a.letter !== undefined) goTo('crown', { crown: 'contracts', letter: a.letter });
  else if (a.good) goTo('trade', { trade: 'market', good: a.good });
  else goTo(a.page, ALSO[kind]);
}

interface Word {
  id: string;
  /** As alerts have it, and 0 for something to do next. */
  how: 0 | Alert['how'];
  picture: ComponentChildren;
  text: string;
  go: () => void;
}

function picture(sim: Sim, a: Alert): ComponentChildren {
  const c = callerIn(sim, a);
  if (c) return <Bust art={faceOf(sim, c)} size={30} />;
  return <Badge name={a.id === 'omen' && sim.s.coming ? eventBadge(sim.s.coming.id) : (mark(a)?.[1] ?? 'trouble')} size={26} />;
}

/** Everything there is to say, the most pressing first: trouble, then whoever's waiting, then what to do next, then whatever's only worth knowing. */
function words(sim: Sim): Word[] {
  const { s } = sim;
  const all = game.alerts(sim);
  const list = all.map((a): Word => ({ id: a.id, how: a.how, picture: picture(sim, a), text: a.text, go: () => follow(sim, a) }));
  // Not the island's trouble, but whoever's playing would want to know before anything.
  if (game.saveFailed) list.unshift({ id: 'unsaved', how: 3, picture: <Badge name="trouble" size={26} />, text: 'The browser isn’t saving this game', go: () => setUi({ modal: 'settings' }) });
  const next: Word[] = [];
  // It isn't obvious that nothing will happen until somebody says so.
  if (s.tick < 7 && game.speed === 0 && s.buildings.some((b) => b.todo > 0)) {
    next.push({ id: 'start', how: 0, picture: <Icon name="play" size={18} />, text: 'Start the clock, and they’ll get on with it', go: togglePause });
  }
  const steward = (id: string, text: string, go: () => void): void => void next.push({ id, how: 0, picture: <Bust art={STEWARD} size={30} />, text, go });
  const g = GOALS[s.goal];
  // The Crown says for itself when a charter's there for the asking.
  if (g && !('rank' in g.done && canPetition(sim).ok)) {
    const far = headway(sim, g.done);
    steward('goal', far ? `${g.title}. ${far}` : g.title, () => goTo(g.page, { told: '', ...partOf(g.done) }));
  }
  if (s.resolve) steward('resolve', `${titleOf(s.resolve)}. ${soFar(sim, s.resolve)}`, () => goTo('people', { people: 'hall' }));
  // Nobody wants to find out afterwards that they should have gone two years ago.
  const best = heyday(sim);
  const value = best ? valuation(sim) : 0;
  if (best && best.value - value >= B.WARN.faded) steward('faded', `The valuer says ${num(value)}. In ${seasonText(best.n)} it was ${num(best.value)}`, () => goTo('crown', { crown: 'charters' }));
  const at = all.filter(waits).length + (list.length - all.length);
  return [...list.slice(0, at), ...next, ...list.slice(at)];
}

export function Message({ sim }: { sim: Sim }) {
  const [all, setAll] = useState(false);
  const list = words(sim);
  const more = list.length - 1;
  useEffect(() => {
    if (more < 1) setAll(false);
  }, [more < 1]);
  if (more < 0) return null;
  return (
    <div class="message">
      <ul aria-label="Things that need seeing to">
        {(all ? list : list.slice(0, 1)).map((w) => (
          <li key={w.id} class={`word word-${w.how}`}>
            <button
              type="button"
              onClick={() => {
                setAll(false);
                w.go();
              }}
            >
              {w.picture}
              <span>
                <span class="sr">{HOW[w.how]}: </span>
                {w.text}
              </span>
              <Icon name="go" size={12} />
            </button>
          </li>
        ))}
      </ul>
      {more > 0 && (
        <button type="button" class="others" aria-expanded={all} aria-label={all ? 'Only the first' : `${num(more)} more`} onClick={() => setAll(!all)}>
          {all ? <Icon name="close" size={14} /> : `+${more}`}
        </button>
      )}
    </div>
  );
}

export function Notices() {
  const now = performance.now();
  const list = ui.notices.filter((n) => n.until > now);
  return (
    <div class={`notices ${ui.placing ? 'up' : ''}`} aria-live="polite">
      {list.map((n) => (
        <button
          key={n.id}
          type="button"
          class={`notice notice-${n.kind}`}
          onClick={() => {
            dropNotice(n.id);
            if (n.page && game.sim) goTo(n.page, n.also);
            else if (n.also && game.sim) setUi(n.also);
          }}
        >
          {typeof n.picture === 'string' ? <Badge name={n.picture} size={28} /> : 'piece' in n.picture ? <Masterpiece of={n.picture.piece} size={48} /> : <Bust art={n.picture} size={40} />}
          <span>
            <b>{n.title}</b>
            {n.text && <small>{n.text}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}

const NEEDED: Record<Need['id'], string> = { settlers: 'settlers', standing: 'standing', great: 'stages of a great work', marks: 'marks' };

/**
 * The steward's next idea, at the top of the page it's about. One at a time: it's a small island. He only goes into it once: turn the page
 * and turn back, and it's a line, until he thinks of something else or somebody asks.
 */
export function Goal({ sim }: { sim: Sim }) {
  const g = GOALS[sim.s.goal]!;
  const says = hint(sim, g);
  useEffect(() => () => setUi({ told: says }), [says]);
  // For a charter, how far along the furthest behind of the things it takes is.
  const need = 'rank' in g.done ? wanting(sim, g.done.rank) : undefined;
  const [has, needs] = need ? [need.has, need.needs] : 'rank' in g.done ? [1, 1] : progress(sim, g.done);
  const far = `${num(Math.floor(Math.min(has, needs)))} of ${num(needs)}${need ? ` ${NEEDED[need.id]}` : ''}`;
  if (ui.told === says) {
    return (
      <button type="button" class="goal told" aria-expanded={false} aria-label={`Your steward suggests: ${g.title}`} onClick={() => setUi({ told: '' })}>
        <Bust art={STEWARD} size={32} />
        <b>{g.title}</b>
        {needs > 1 && <small>{far}</small>}
        <Icon name="down" size={16} />
      </button>
    );
  }
  return (
    <section class="goal" aria-label="Your steward suggests">
      <Bust art={STEWARD} size={52} />
      <div>
        <h3>{g.title}</h3>
        <p>{says}</p>
        {needs > 1 && (
          <div class="goal-far">
            <Meter value={has} max={needs} label={`${g.title}: progress`} />
            {far}
          </div>
        )}
        {g.reward > 0 && (
          <Tip class="goal-reward" tip="What the Crown sends when it’s done. They like to see improvement.">
            <i class="coin" aria-hidden="true" />
            {num(g.reward)} when it’s done
          </Tip>
        )}
      </div>
    </section>
  );
}
