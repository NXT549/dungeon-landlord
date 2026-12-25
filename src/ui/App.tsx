/** The table: a bar along the top, the island on the left, and the paperwork on the right. */
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useEffect, useErrorBoundary, useLayoutEffect } from 'preact/hooks';
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { goTo, setUi, ui } from '../app/store';
import { sitFor } from '../render/art';
import { Badge } from '../render/art/Badge';
import { OFFICER_ART, STEWARD, settlerArt } from '../render/art/cast';
import { Textures } from '../render/art/Textures';
import { Season } from '../render/Print';
import { Heading } from '../render/scenes';
import { DRY, wear } from '../render/seasons';
import { Paused } from '../render/still';
import { GOALS } from '../data';
import { dayOf, going, now, type Page, type Sim } from '../sim';
import { faceOf } from './bits';
import { Board } from './Board';
import { Cheer } from './Cheer';
import { wireControls } from './control';
import { Dialogs } from './Dialogs';
import { useMedia, useRefresh } from './hooks';
import { Inspector, filed } from './Inspector';
import { Goal, Message, Notices } from './Overlays';
import { Accounts } from './pages/Accounts';
import { Build } from './pages/Build';
import { Crown } from './pages/Crown';
import { People } from './pages/People';
import { Trade } from './pages/Trade';
import { TABS } from './tabs';
import { TipLayer } from './Tip';
import { Title } from './Title';
import { TopBar } from './TopBar';
import './style.css';
import './table.css';
import './pages.css';
import './trade.css';
import './office.css';
import './title.css';

/** One broken half shouldn't take the rest of the interface with it. */
function Guard({ children, name }: { children: ComponentChildren; name: string }) {
  const [error, reset] = useErrorBoundary((e: unknown) => console.error(`The ${name} failed:`, e));
  if (error) {
    return (
      <div class="panel-error">
        <p>The {name} tripped over something. The game is still running, and still saving.</p>
        <button type="button" class="btn btn-plain" onClick={reset}>
          Try again
        </button>
      </div>
    );
  }
  return <>{children}</>;
}

const PAGES: Record<Page, { title: string; Body: FunctionComponent<{ sim: Sim }> }> = {
  build: { title: 'Build', Body: Build },
  people: { title: 'People', Body: People },
  trade: { title: 'Trade', Body: Trade },
  crown: { title: 'The Crown', Body: Crown },
  accounts: { title: 'Accounts', Body: Accounts },
};

/** Faces for the picture: the first few people to come, who feel it's their road. */
const looksOf = (sim: Sim): string => sim.s.settlers.slice(0, 5).map((p) => p.look).join(' ');

/** The page on show: its picture, whatever's on it, and the steward's advice if it's about that. */
function Side({ sim }: { sim: Sim }) {
  const { page } = ui;
  const { title, Body } = PAGES[page];
  return (
    <div class="side-body" key={page}>
      <header class="page-head">
        <Heading page={page} looks={page === 'people' ? looksOf(sim) : ''} />
        <h2>{title}</h2>
      </header>
      {GOALS[sim.s.goal]?.page === page && <Goal sim={sim} />}
      <Guard name={`${title} page`}>
        <Body sim={sim} />
      </Guard>
    </div>
  );
}

function Tabs({ sim, phone }: { sim: Sim; phone: boolean }) {
  // With the board always in view, so is the message over it.
  const wants = new Set(phone ? game.alerts(sim).filter((a) => a.how > 1).map((a) => a.page) : []);
  const file = filed(sim);
  return (
    <nav class={phone ? 'bottom-tabs' : 'tabs'} aria-label="Pages">
      {phone && (
        <button type="button" class={ui.map ? 'on' : ''} aria-pressed={ui.map} onClick={() => setUi({ map: true, picked: null })}>
          <Badge name="map" size={26} />
          <span>Map</span>
        </button>
      )}
      {TABS.map((t) => {
        const on = phone ? !ui.map && ui.page === t.id : ui.page === t.id && !file;
        return (
          <button key={t.id} type="button" class={on ? 'on' : ''} aria-pressed={on} onClick={() => goTo(t.id)} title={`${t.name} (${t.name[0]})`}>
            <Badge name={t.badge} size={26} />
            <span>{t.name}</span>
            {wants.has(t.id) && !on && <i class="dot" title="Something there needs seeing to" />}
          </button>
        );
      })}
    </nav>
  );
}

function Play() {
  const sim = game.sim!;
  const phone = useMedia('(max-width: 820px)');
  const showMap = !phone || ui.map;
  const file = filed(sim);
  return (
    <div class={`game ${phone ? 'phone' : 'desktop'}`}>
      <TopBar />
      <main class="table">
        <section class="board" hidden={!showMap} aria-label="The island">
          <Guard name="board">
            {/* Out of sight, it catches up once a day, so that there's no wait for it when it's wanted. */}
            <Paused when={!showMap} but={dayOf(sim.s.tick)}>
              <Board />
            </Paused>
          </Guard>
          {showMap && !ui.placing && !(phone && file) && <Message sim={sim} />}
        </section>
        {(!phone || !showMap) && (
          <aside class="side">
            {!phone && <Tabs sim={sim} phone={false} />}
            {!phone && file ? (
              <div class="side-body" key="file">
                <Guard name="file">
                  <Inspector sim={sim} />
                </Guard>
              </div>
            ) : (
              <Side sim={sim} />
            )}
          </aside>
        )}
        {phone && showMap && file && !ui.placing && (
          <aside class="sheet">
            <Guard name="file">
              <Inspector sim={sim} />
            </Guard>
          </aside>
        )}
      </main>
      {phone && <Tabs sim={sim} phone />}
    </div>
  );
}

export function App() {
  useRefresh();
  useEffect(() => wireControls(), []);
  const calm = reducedMotion(game.settings);
  const { sim } = game;
  const season = !sim ? 1 : going(sim, 'drought') ? DRY : now(sim);
  useLayoutEffect(() => void document.documentElement.classList.toggle('calm', calm), [calm]);
  useLayoutEffect(() => wear(season), [season]);
  // Portraits are drawn in spare moments, so that no page has to wait for its people.
  const crowd = sim?.s.settlers.length ?? 0;
  useEffect(() => {
    void sitFor(STEWARD);
    for (const p of sim?.s.settlers ?? []) void sitFor(settlerArt(p.look));
  }, [sim, crowd]);
  const callers = sim ? [...sim.s.callers.map((c) => c.id), ...sim.s.candidates].join() : '';
  useEffect(() => {
    if (!sim) return;
    for (const c of sim.s.callers) void sitFor(faceOf(sim, c));
    for (const id of [...sim.s.household.map((o) => o.id), ...sim.s.candidates]) void sitFor(OFFICER_ART[id]);
  }, [sim, callers]);
  return (
    <Season.Provider value={season}>
      <Textures />
      {sim ? <Play key={sim.s.seed} /> : <Title />}
      <Dialogs />
      <Notices />
      <Cheer />
      <TipLayer />
    </Season.Provider>
  );
}
