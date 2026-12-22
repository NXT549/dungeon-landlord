/** What lies over the board: trouble in the top corner, news in the bottom one, and a sign when the clock has stopped. */
import { useState } from 'preact/hooks';
import { game } from '../app/game';
import { dropNotice, goTo, setUi, ui, type Ui } from '../app/store';
import { GOALS } from '../data';
import { Badge, type BadgeName } from '../render/art/Badge';
import { alerts, hint, num, progress, type Alert, type Sim } from '../sim';
import { STEWARD } from '../render/art/cast';
import { Bust, Meter } from './bits';
import { pick } from './control';
import { Icon } from './Icon';
import { hasTab } from './tabs';
import { Tip } from './Tip';

const MARKS: [starts: string, badge: BadgeName][] = [
  ['broke', 'coin'], ['question', 'letter'], ['food', 'food'], ['fuel', 'fuel'], ['contract', 'letter'], ['loan', 'coin'], ['skint', 'food'], ['homeless', 'bed'],
  ['beds', 'bed'], ['hurt', 'fire'], ['without', 'trade'], ['full', 'house'], ['nobody', 'people'], ['idle', 'people'], ['tools', 'tools'], ['charter', 'crown'],
];
const HOW = { 1: 'Worth knowing', 2: 'Trouble', 3: 'Urgent' } as const;

/** Where on a page an alert sends you. */
const ALSO: Record<string, Partial<Ui>> = {
  loan: { accounts: 'loans' }, broke: { accounts: 'loans' }, charter: { crown: 'charters' }, contract: { crown: 'contracts' }, homeless: { group: 'homes' }, beds: { group: 'homes' },
  skint: { people: 'settlers' }, food: { trade: 'market', good: 'bread' }, fuel: { trade: 'market', good: 'firewood' }, tools: { trade: 'market', good: 'tools' },
};
const kind = (a: Alert): string => MARKS.find(([starts]) => a.id.startsWith(starts))?.[0] ?? '';

function follow(a: Alert): void {
  if (kind(a) === 'question') setUi({ modal: 'question' });
  else if (a.building !== undefined) pick({ k: 'building', id: a.building });
  else goTo(a.page, ALSO[kind(a)]);
}

export function Alerts({ sim, few }: { sim: Sim; few: number }) {
  const [all, setAll] = useState(false);
  const list = alerts(sim);
  const shown = all ? list : list.slice(0, few);
  const more = list.length - shown.length;
  if (list.length === 0) return null;
  return (
    <ul class="alerts" aria-label="Things that need seeing to">
      {shown.map((a) => {
        const words = (
          <>
            <Badge name={MARKS.find(([starts]) => a.id.startsWith(starts))?.[1] ?? 'trouble'} size={24} />
            <span>
              <span class="sr">{HOW[a.how]}: </span>
              {a.text}
            </span>
            {a.how === 3 && <b aria-hidden="true">!</b>}
          </>
        );
        const goes = a.building !== undefined || kind(a) === 'question' || hasTab(a.page);
        return (
          <li key={a.id} class={`alert alert-${a.how}`}>
            {goes ? (
              <button type="button" onClick={() => follow(a)}>
                {words}
                <Icon name="go" size={13} />
              </button>
            ) : (
              <span class="alert-flat">{words}</span>
            )}
          </li>
        );
      })}
      {(more > 0 || all) && list.length > few && (
        <li class="alert-more">
          <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? 'Fewer' : `and ${more} more`}
          </button>
        </li>
      )}
    </ul>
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
            if (n.page && game.sim && hasTab(n.page)) goTo(n.page);
          }}
        >
          <Badge name={n.badge as BadgeName} size={30} />
          <span>
            <b>{n.title}</b>
            {n.text && <small>{n.text}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}

/** Nothing on the board is moving, and this says why. */
export function Stopped({ sim, phone }: { sim: Sim; phone: boolean }) {
  if (game.speed > 0 || sim.s.over) return null;
  const fresh = sim.s.tick < 7;
  const press = phone ? 'press here' : 'press here or Space';
  return (
    <button type="button" class="stopped" onClick={() => game.togglePause()}>
      <Icon name="pause" size={16} />
      <span>
        <b>{fresh ? 'The clock hasn’t started' : 'Paused'}</b>
        <small>{fresh ? `Look round, build something, then ${press}.` : `P${press.slice(1)} to go on.`}</small>
      </span>
    </button>
  );
}

/** The steward's next idea. One at a time: it's a small island. */
export function Goal({ sim }: { sim: Sim }) {
  const g = GOALS[sim.s.goal];
  if (!g) return null;
  const [has, needs] = progress(sim, g.done);
  return (
    <section class="goal" aria-label="Your steward suggests">
      <Bust art={STEWARD} size={66} tint="#86bfa9" />
      <div>
        <small>Your steward suggests</small>
        <h3>{g.title}</h3>
        <p>{hint(sim, g)}</p>
        <div class="goal-foot">
          {needs > 1 && (
            <>
              <Meter value={has} max={needs} label={`${g.title}: progress`} />
              <span>
                {num(Math.floor(Math.min(has, needs)))} of {num(needs)}
              </span>
            </>
          )}
        </div>
      </div>
      {g.reward > 0 && (
        <Tip class="goal-reward" tip="What the Crown sends when it’s done. They like to see improvement.">
          <i class="coin" aria-hidden="true" />
          <b>{num(g.reward)}</b>
          <small>when done</small>
        </Tip>
      )}
    </section>
  );
}

/** The same on one line, for the top of a phone's map. */
export function GoalStrip({ sim }: { sim: Sim }) {
  const g = GOALS[sim.s.goal];
  if (!g) return null;
  return (
    <button type="button" class="goal-strip" onClick={() => goTo(hasTab(g.page) ? g.page : 'build')}>
      <Badge name="goal" size={20} />
      <span>{g.title}</span>
      <Icon name="go" size={12} />
    </button>
  );
}
