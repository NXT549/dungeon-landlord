import { useEffect, useErrorBoundary, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { dropToast, setUi, ui, type Screen, type ToastKind } from '../app/store';
import { BUSINESSES, CLERK, LAYERS, REGIONS } from '../data';
import { costOf, isOpen, managed, owned } from '../sim/business';
import { openUpgrades } from '../sim/progress';
import { questSlots, questsActive } from '../sim/quests';
import { feeOf, holdingOut, holds, priceOf, reachable, snub } from '../sim/rivals';
import { stewardReady } from '../sim/steward';
import { openScreens, shownLayer, wireControls } from './control';
import { Badge, type BadgeName } from './art/Badge';
import { Textures } from './art/Textures';
import { useRefresh, useSoon } from './hooks';
import { Icon } from './Icon';
import { KingdomMap } from './map/KingdomMap';
import { AwayDialog, ConfirmDialog, HelpDialog, SettingsDialog } from './modals/Dialogs';
import { CrownedDialog, ThroneDialog } from './modals/Throne';
import { BusinessPanel } from './panels/BusinessPanel';
import { Paused } from './still';
import { Title } from './Title';
import { TopBar } from './TopBar';

function useMedia(query: string): boolean {
  const [match, setMatch] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = (): void => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}

/** One broken half shouldn't take the rest of the interface with it. */
function Guard({ children, name }: { children: ComponentChildren; name: string }) {
  const [error, reset] = useErrorBoundary((e: unknown) => console.error(`The ${name} failed:`, e));
  if (error) {
    return (
      <div class="panel-error">
        <p>The {name} tripped over something. The game is still running.</p>
        <button type="button" class="btn btn-plain" onClick={reset}>
          Try again
        </button>
      </div>
    );
  }
  return <>{children}</>;
}

/** Every tab, open or not, so you can see where this is going. */
const SCREENS: { id: Screen; name: string }[] = [...LAYERS, { id: 'rivals', name: 'Rivals' }];

/** Whether a tab wants you: something new to pay for, or a quest waiting to be posted. */
function wants(layer: Screen): boolean {
  const sim = game.sim!;
  const run = sim.s.run;
  const gold = run.gold;
  if (layer === 'rivals') {
    if (run.raid && run.raid.stance === null) return true;
    if (openUpgrades(sim).some((u) => u.layer === 'war' && gold >= u.cost)) return true;
    return REGIONS.some((r) => {
      if (holds(sim, r.id) || !reachable(sim, r.id) || snub(sim, r.owner)) return false;
      return holdingOut(sim, r.id) ? !run.priceWar && gold >= feeOf(sim, r.id) : gold >= priceOf(sim, r.id);
    });
  }
  const steward = LAYERS.find((l) => l.id === layer)!.steward;
  if (steward && run.stewards[layer] === undefined && stewardReady(sim, layer) && gold >= steward.cost) return true;
  if (openUpgrades(sim).some((u) => u.layer === layer && gold >= u.cost)) return true;
  if (layer === 'dungeon') {
    const floors = BUSINESSES.filter((b) => b.floor && owned(sim, b.id) > 0);
    if (floors.length > 0 && !run.clerk && gold >= CLERK.cost) return true;
    if (questsActive(sim) < questSlots(sim) && floors.some((b) => !run.quests[b.id])) return true;
  }
  return BUSINESSES.some((b) => {
    if (b.layer !== layer || !isOpen(sim, b.id)) return false;
    if (owned(sim, b.id) === 0) return gold >= costOf(sim, b.id, 1);
    return b.manager !== undefined && !managed(sim, b.id) && gold >= b.manager.cost;
  });
}

interface TabProps {
  badge: BadgeName;
  name: string;
  on: boolean;
  wants?: boolean;
  open: () => void;
  class?: string;
}

function Tab({ badge, name, on, wants: calls = false, open, class: cls = '' }: TabProps) {
  return (
    <button type="button" class={`${cls} ${on ? 'on' : ''}`} aria-pressed={on} onClick={open}>
      <Badge name={badge} />
      <span>{name}</span>
      {calls && <i class="dot" title="Something to buy" />}
    </button>
  );
}

function Realm() {
  const phone = useMedia('(max-width: 820px)');
  const showPanel = !phone || ui.tab === 'panel';
  // Drawing the kingdom is the slowest thing here, so everything else goes first, and on a phone it's kept once
  // drawn, and only put out of sight.
  const showMap = useSoon(!phone || ui.tab === 'map');
  const drawn = useRef(false);
  drawn.current ||= showMap;
  const sim = game.sim!;
  const shown = shownLayer(sim);
  return (
    <div class={`game ${phone ? 'phone' : 'desktop'}`}>
      <TopBar />
      <main class="main">
        {drawn.current && (
          <Guard name="map">
            <Paused when={!showMap}>
              <KingdomMap hidden={!showMap} />
            </Paused>
          </Guard>
        )}
        {showPanel && (
          <aside class="side">
            {!phone && (
              <nav class="layers" aria-label="Your businesses">
                {SCREENS.map((l) =>
                  openScreens(sim).includes(l.id) ? (
                    <Tab
                      key={l.id}
                      class="layer"
                      badge={l.id}
                      name={l.name}
                      on={shown === l.id}
                      wants={shown !== l.id && wants(l.id)}
                      open={() => setUi({ layer: l.id })}
                    />
                  ) : (
                    <span key={l.id} class="layer" title={`${l.name}: earn more to open it`}>
                      <Icon name="lock" size={20} />
                      <span>{l.name}</span>
                    </span>
                  ),
                )}
              </nav>
            )}
            <div class="side-body">
              <Guard name="businesses">
                <BusinessPanel />
              </Guard>
            </div>
          </aside>
        )}
      </main>
      {phone && (
        <nav class="bottom-tabs" aria-label="Screens">
          {SCREENS.filter((l) => openScreens(sim).includes(l.id)).map((l) => {
            const on = ui.tab === 'panel' && shown === l.id;
            const open = (): void => setUi({ tab: 'panel', layer: l.id });
            return <Tab key={l.id} badge={l.id} name={l.name} on={on} wants={!on && wants(l.id)} open={open} />;
          })}
          <Tab badge="map" name="Map" on={ui.tab === 'map'} open={() => setUi({ tab: 'map' })} />
        </nav>
      )}
    </div>
  );
}

const NOTICES: Record<ToastKind, BadgeName> = { goal: 'goal', milestone: 'house', unlock: 'key', info: 'letter', error: 'trouble' };

function Toasts() {
  const now = Date.now();
  const list = ui.toasts.filter((t) => t.until > now);
  return (
    <div class="toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} class={`toast toast-${t.kind}`} onClick={() => dropToast(t.id)} role="status">
          <Badge name={NOTICES[t.kind]} size={28} />
          <div>
            <b>{t.title}</b>
            {t.text && <span>{t.text}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function App() {
  useRefresh();
  useEffect(() => wireControls(), []);
  const calm = reducedMotion(game.settings);
  useLayoutEffect(() => void document.documentElement.classList.toggle('calm', calm), [calm]);
  return (
    <>
      <Textures />
      {game.sim ? <Realm /> : <Title />}
      {game.sim && <AwayDialog />}
      {ui.modal === 'throne' && <ThroneDialog />}
      {ui.modal === 'crowned' && <CrownedDialog />}
      {ui.modal === 'settings' && <SettingsDialog />}
      {ui.modal === 'help' && <HelpDialog />}
      <ConfirmDialog />
      <Toasts />
    </>
  );
}
