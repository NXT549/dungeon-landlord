/** What's said over the board: the one thing that matters most, with the rest behind it, and news as it comes in. */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { dropNotice, goTo, setUi, ui, type Ui } from '../app/store';
import { GOALS } from '../data';
import { Badge, type BadgeName } from '../render/art/Badge';
import { alerts, hint, num, progress, type Alert, type Sim } from '../sim';
import { STEWARD } from '../render/art/cast';
import { Bust, Meter } from './bits';
import { pick, togglePause } from './control';
import { Icon } from './Icon';
import { Tip } from './Tip';

const MARKS: [starts: string, badge: BadgeName][] = [
  ['broke', 'coin'], ['losing', 'coin'], ['question', 'letter'], ['food', 'food'], ['fuel', 'fuel'], ['contract', 'letter'], ['loan', 'coin'], ['skint', 'food'], ['homeless', 'bed'],
  ['beds', 'bed'], ['hurt', 'fire'], ['without', 'trade'], ['full', 'house'], ['nobody', 'people'], ['idle', 'people'], ['tools', 'tools'], ['charter', 'crown'],
];
const HOW = { 0: 'Next', 1: 'Worth knowing', 2: 'Trouble', 3: 'Urgent' } as const;

/** Where on a page an alert sends you. */
const ALSO: Record<string, Partial<Ui>> = {
  loan: { accounts: 'loans' }, broke: { accounts: 'loans' }, losing: { accounts: 'books' }, charter: { crown: 'charters' }, contract: { crown: 'contracts' }, homeless: { group: 'homes' }, beds: { group: 'homes' },
  food: { trade: 'market', good: 'bread', group: 'food' }, fuel: { trade: 'market', good: 'firewood' }, tools: { trade: 'market', good: 'tools' }, nobody: { people: 'work' }, skint: { people: 'terms' },
};
const mark = (a: Alert) => MARKS.find(([starts]) => a.id.startsWith(starts));

function follow(a: Alert): void {
  const kind = mark(a)?.[0] ?? '';
  if (kind === 'question') setUi({ modal: 'question' });
  else if (a.building !== undefined) pick({ k: 'building', id: a.building });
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

/** Everything there is to say, the most pressing first: trouble, then what to do next, then whatever's only worth knowing. */
function words(sim: Sim): Word[] {
  const { s } = sim;
  const list = alerts(sim).map((a): Word => ({ id: a.id, how: a.how, picture: <Badge name={mark(a)?.[1] ?? 'trouble'} size={26} />, text: a.text, go: () => follow(a) }));
  const next: Word[] = [];
  // It isn't obvious that nothing will happen until somebody says so.
  if (s.tick < 7 && game.speed === 0 && s.buildings.some((b) => b.todo > 0)) {
    next.push({ id: 'start', how: 0, picture: <Icon name="play" size={18} />, text: 'Start the clock, and they’ll get on with it', go: togglePause });
  }
  const g = GOALS[s.goal];
  if (g) next.push({ id: 'goal', how: 0, picture: <Bust art={STEWARD} size={30} />, text: g.title, go: () => goTo(g.page) });
  const at = list.filter((w) => w.how > 1).length;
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
  const now = Date.now();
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
            if (n.page && game.sim) goTo(n.page);
          }}
        >
          <Badge name={n.badge as BadgeName} size={28} />
          <span>
            <b>{n.title}</b>
            {n.text && <small>{n.text}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}

/** The steward's next idea, at the top of the page it's about. One at a time: it's a small island. */
export function Goal({ sim }: { sim: Sim }) {
  const g = GOALS[sim.s.goal];
  if (!g) return null;
  const [has, needs] = progress(sim, g.done);
  return (
    <section class="goal" aria-label="Your steward suggests">
      <Bust art={STEWARD} size={52} />
      <div>
        <h3>{g.title}</h3>
        <p>{hint(sim, g)}</p>
        {needs > 1 && (
          <div class="goal-far">
            <Meter value={has} max={needs} label={`${g.title}: progress`} />
            {num(Math.floor(Math.min(has, needs)))} of {num(needs)}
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
