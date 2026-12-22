import { useEffect, useErrorBoundary, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { game } from '../app/game';
import { dropToast, setUi, ui, type Screen } from '../app/store';
import { BUSINESSES, CLERK, LAYERS, REGIONS } from '../data';
import { costOf, isOpen, managed, owned } from '../sim/business';
import { openUpgrades } from '../sim/progress';
import { questSlots, questsActive } from '../sim/quests';
import { feeOf, holdingOut, holds, priceOf, reachable, snub } from '../sim/rivals';
import { stewardReady } from '../sim/steward';
import { openScreens, shownLayer, wireControls } from './control';
import { useRefresh } from './hooks';
import { Icon, type IconName } from './Icon';
import { KingdomMap } from './map/KingdomMap';
import { AwayDialog, ConfirmDialog, HelpDialog, SettingsDialog } from './modals/Dialogs';
import { CrownedDialog, ThroneDialog } from './modals/Throne';
import { BusinessPanel } from './panels/BusinessPanel';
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

const TAB_ICONS: Record<Screen, IconName> = { inn: 'tenants', town: 'shop', guild: 'raid', dungeon: 'death', rivals: 'fame' };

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

function Realm() {
  const phone = useMedia('(max-width: 820px)');
  const showMap = !phone || ui.tab === 'map';
  const showPanel = !phone || ui.tab === 'panel';
  const sim = game.sim!;
  const shown = shownLayer(sim);
  return (
    <div class={`game ${phone ? 'phone' : 'desktop'}`}>
      <TopBar />
      <main class="main">
        {showMap && (
          <Guard name="map">
            <KingdomMap />
          </Guard>
        )}
        {showPanel && (
          <aside class="side">
            {!phone && (
              <nav class="layers" aria-label="Your businesses">
                {SCREENS.map((l) =>
                  openScreens(sim).includes(l.id) ? (
                    <button key={l.id} type="button" class={`layer ${shown === l.id ? 'on' : ''}`} aria-pressed={shown === l.id} onClick={() => setUi({ layer: l.id })}>
                      {l.name}
                      {shown !== l.id && wants(l.id) && <i class="dot" title="Something to buy" />}
                    </button>
                  ) : (
                    <span key={l.id} class="layer" title={`${l.name}: earn more to open it`}>
                      <Icon name="lock" size={11} /> {l.name}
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
            return (
              <button key={l.id} type="button" class={on ? 'on' : ''} aria-pressed={on} onClick={() => setUi({ tab: 'panel', layer: l.id })}>
                <Icon name={TAB_ICONS[l.id]} size={20} />
                <span>
                  {l.name}
                  {!on && wants(l.id) && <i class="dot" title="Something to buy" />}
                </span>
              </button>
            );
          })}
          <button type="button" class={ui.tab === 'map' ? 'on' : ''} aria-pressed={ui.tab === 'map'} onClick={() => setUi({ tab: 'map' })}>
            <Icon name="map" size={20} />
            <span>Map</span>
          </button>
        </nav>
      )}
    </div>
  );
}

function Toasts() {
  const now = Date.now();
  const list = ui.toasts.filter((t) => t.until > now);
  return (
    <div class="toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} class={`toast toast-${t.kind}`} onClick={() => dropToast(t.id)} role="status">
          <b>{t.title}</b>
          {t.text && <span>{t.text}</span>}
        </div>
      ))}
    </div>
  );
}

export function App() {
  useRefresh();
  useEffect(() => wireControls(), []);
  return (
    <>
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
