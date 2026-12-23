/** The table: a bar along the top, the island on the left, and the paperwork on the right. */
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useEffect, useErrorBoundary, useLayoutEffect } from 'preact/hooks';
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { goTo, setUi, ui } from '../app/store';
import { sitFor } from '../render/art';
import { Badge } from '../render/art/Badge';
import { STEWARD, settlerArt } from '../render/art/cast';
import { Textures } from '../render/art/Textures';
import { Season } from '../render/Print';
import { Heading } from '../render/scenes';
import { wear } from '../render/seasons';
import { Paused } from '../render/still';
import { GOALS } from '../data';
import { alerts, beds, dayOf, lower, mood, now, num, plural, spirits, type Page, type Sim } from '../sim';
import { Board } from './Board';
import { wireControls } from './control';
import { Dialogs } from './Dialogs';
import { useMedia, useRefresh } from './hooks';
import { Inspector, filed } from './Inspector';
import { Alerts, Goal, GoalStrip, Notices, Stopped } from './Overlays';
import { Accounts, news as accountsNews } from './pages/Accounts';
import { Build } from './pages/Build';
import { Crown, news as crownNews } from './pages/Crown';
import { People } from './pages/People';
import { Trade, news as tradeNews } from './pages/Trade';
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

interface PageDef {
  title: string;
  /** The one line that matters most today. */
  say: (sim: Sim) => string;
  Body: FunctionComponent<{ sim: Sim }>;
}

const PAGES: Record<Page, PageDef> = {
  build: {
    title: 'Build',
    say: ({ s }) => {
      const sites = s.buildings.filter((b) => b.todo > 0).length;
      return `${plural(s.buildings.filter((b) => b.level > 0).length, 'building')}, ${sites > 0 ? `${num(sites)} in hand` : 'nothing in hand'}`;
    },
    Body: Build,
  },
  people: {
    title: 'People',
    say: (sim) => `${plural(sim.s.settlers.length, 'settler')}, ${plural(beds(sim), 'bed')}, ${lower(spirits(mood(sim)))}`,
    Body: People,
  },
  trade: { title: 'Trade', say: tradeNews, Body: Trade },
  crown: { title: 'The Crown', say: crownNews, Body: Crown },
  accounts: { title: 'Accounts', say: accountsNews, Body: Accounts },
};

/** Faces for the picture: the first few people to come, who feel it's their road. */
const looksOf = (sim: Sim): string => sim.s.settlers.slice(0, 5).map((p) => p.look).join(' ');

/** The page on show: its picture, the steward's advice, and whatever's on it. */
function Side({ sim }: { sim: Sim }) {
  const { page } = ui;
  const { title, say, Body } = PAGES[page];
  return (
    <div class="side-body" key={page}>
      <header class="page-head">
        <Heading page={page} looks={page === 'people' ? looksOf(sim) : ''} />
        <div class="plate">
          <h2>{title}</h2>
          <small>{say(sim)}</small>
        </div>
      </header>
      {GOALS[sim.s.goal]?.page === page ? <Goal sim={sim} /> : <GoalStrip sim={sim} />}
      <Guard name={`${title} page`}>
        <Body sim={sim} />
      </Guard>
    </div>
  );
}

function Tabs({ sim, phone }: { sim: Sim; phone: boolean }) {
  const wants = new Set(alerts(sim).filter((a) => a.how > 1).map((a) => a.page));
  const file = filed(sim);
  return (
    <nav class={phone ? 'bottom-tabs' : 'tabs'} aria-label="Pages">
      {phone && (
        <button type="button" class={ui.map ? 'on' : ''} aria-pressed={ui.map} onClick={() => setUi({ map: true, picked: null })}>
          <Badge name="map" size={28} />
          <span>Map</span>
        </button>
      )}
      {TABS.map((t) => {
        const on = phone ? !ui.map && ui.page === t.id : ui.page === t.id && !file;
        return (
          <button key={t.id} type="button" class={on ? 'on' : ''} aria-pressed={on} onClick={() => goTo(t.id)} title={`${t.name} (${t.name[0]})`}>
            <Badge name={t.badge} size={28} />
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
  // Or on its side, and longer: laid out like a desk, but with a phone's height.
  const small = useMedia('(max-height: 480px)') || phone;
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
          {showMap && (
            <div class="corner">
              {phone && !ui.placing && <GoalStrip sim={sim} />}
              {!(small && ui.placing) && !(phone && file) && <Alerts sim={sim} few={small ? 1 : 4} />}
              {!(small && ui.placing) && !(phone && file) && <Stopped sim={sim} phone={small} />}
            </div>
          )}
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
  const season = sim ? now(sim) : 1;
  useLayoutEffect(() => void document.documentElement.classList.toggle('calm', calm), [calm]);
  useLayoutEffect(() => wear(season), [season]);
  // Portraits are drawn in spare moments, so that no page has to wait for its people.
  const crowd = sim?.s.settlers.length ?? 0;
  useEffect(() => {
    void sitFor(STEWARD);
    for (const p of sim?.s.settlers ?? []) void sitFor(settlerArt(p.look));
  }, [sim, crowd]);
  return (
    <Season.Provider value={season}>
      <Textures />
      {sim ? <Play key={sim.s.seed} /> : <Title />}
      <Dialogs />
      <Notices />
      <TipLayer />
    </Season.Provider>
  );
}
