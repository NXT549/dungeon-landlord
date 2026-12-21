import type { ComponentChildren } from 'preact';
import { useEffect, useErrorBoundary, useRef, useState } from 'preact/hooks';
import { UNLOCKS, ZONES } from '../data';
import { game } from '../app/game';
import { dropToast, setUi, ui, type Tab } from '../app/store';
import { mountMap } from '../render/mount';
import { nextTip } from '../sim/progress';
import { hasPile } from '../sim/rooms';
import { Sprite } from './bits';
import { act, selectFloor, wireControls } from './control';
import { useRefresh } from './hooks';
import { Icon, type IconName } from './Icon';
import { AwayDialog, ConfirmDialog, HelpDialog, LetterDialog, SettingsDialog } from './modals/Dialogs';
import { DebugDialog } from './modals/Debug';
import { BetweenRuns, EvictionDialog } from './modals/Prestige';
import { BuildPanel } from './panels/BuildPanel';
import { CollectionsPanel } from './panels/CollectionsPanel';
import { GuildPanel } from './panels/GuildPanel';
import { LedgerPanel } from './panels/LedgerPanel';
import { RoomCard } from './panels/RoomCard';
import { ShopPanel } from './panels/ShopPanel';
import { TenantsPanel } from './panels/TenantsPanel';
import { UpgradesPanel } from './panels/UpgradesPanel';
import { Goals, RaidLog } from './RaidLog';
import { Speeds, TopBar } from './TopBar';
import { Title } from './Title';

const TABS: { id: Tab; name: string; key: string; icon: IconName }[] = [
  { id: 'build', name: 'Build', key: 'B', icon: 'build' },
  { id: 'tenants', name: 'Tenants', key: 'T', icon: 'tenants' },
  { id: 'shop', name: 'Shop', key: 'S', icon: 'shop' },
  { id: 'upgrades', name: 'Upgrades', key: 'U', icon: 'upgrades' },
  { id: 'guild', name: 'Guild', key: 'G', icon: 'guild' },
  { id: 'ledger', name: 'Ledger', key: 'L', icon: 'ledger' },
  { id: 'collections', name: 'Collections', key: 'C', icon: 'collections' },
];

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

function MapView({ phone }: { phone: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    return mountMap(ref.current);
  }, []);
  // A phone's sky only has room for the pause button. Once there are floors or speeds to pick, they get a bar.
  const bar = phone && (game.sim!.s.run.floors.length > 1 || game.canSpeed(2));
  return (
    <div class="map-wrap">
      {bar && (
        <div class="lift-bar">
          <Speeds />
          <Floors />
        </div>
      )}
      <div class="map-box">
        <div class="map" ref={ref} aria-label="The dungeon map. Tap a room to select it." />
        {/* In the sky over the street, where there's nothing to hide. */}
        {!bar && (
          <div class="map-controls">
            <Floors />
            <Speeds />
          </div>
        )}
        {ui.tool && (
          <div class="tool-banner">
            {ui.tool.kind === 'dig' ? 'Digging: tap solid rock next to a room.' : ui.tool.kind === 'build' ? 'Building: tap an empty room.' : ui.tool.kind === 'move' ? 'Moving: tap an empty room.' : 'Moving in: tap an empty lair.'}
            <button type="button" class="chip" onClick={() => setUi({ tool: null })}>
              Done
            </button>
          </div>
        )}
        {game.paused && <div class="paused-banner">Paused</div>}
      </div>
    </div>
  );
}

/** The floor switcher. It only appears once there's somewhere to switch to. */
function Floors() {
  const run = game.sim!.s.run;
  if (run.floors.length < 2) return null;
  return (
    <nav class="lift" aria-label="Floors">
      {run.floors.map((f, i) => {
        const z = ZONES[f.zone]!;
        const busy = run.parties.some((p) => p.floor === i && p.phase !== 'gone');
        const piles = f.rooms.some(hasPile);
        return (
          <button
            key={i}
            type="button"
            class={`lift-btn ${ui.floor === i ? 'on' : ''}`}
            aria-pressed={ui.floor === i}
            title={`${z.name}${busy ? ': heroes inside' : ''}${piles ? ', takings to collect' : ''}`}
            onClick={() => selectFloor(i)}
          >
            <span class="lift-code">{z.code}</span>
            {busy && (
              <span class="lift-dot" aria-label="heroes inside">
                <Icon name="raid" size={11} />
              </span>
            )}
            {piles && (
              <span class="lift-dot coin" aria-label="takings to collect">
                <Icon name="coin" size={11} />
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

function MortTip() {
  const sim = game.sim!;
  if (!game.settings.tips) return null;
  const tip = nextTip(sim);
  if (!tip) return null;
  return (
    <div class="mort-tip" role="note">
      <Sprite id="tenant.skeleton" size={40} />
      <div class="mort-text">
        <b>Mort:</b> {tip.text}
      </div>
      <button type="button" class="chip" onClick={() => act({ do: 'tip', id: tip.id }, true)}>
        Got it
      </button>
    </div>
  );
}

/** Under the map there's room for one of Mort's jobs at a time, with his advice under it when he has some. */
function NextStep() {
  const sim = game.sim!;
  const tip = game.settings.tips ? nextTip(sim) : null;
  return (
    <Goals
      count={1}
      advice={
        tip && (
          <div class="goal-advice">
            <span>
              <b>Mort:</b> {tip.text}
            </span>
            <button type="button" class="chip" onClick={() => act({ do: 'tip', id: tip.id }, true)}>
              Got it
            </button>
          </div>
        )
      }
    />
  );
}

function Toasts() {
  const now = Date.now();
  // The newest two. Any more and they pile up over the game.
  const list = ui.toasts.filter((t) => t.until > now).slice(-2);
  return (
    <div class="toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} class={`toast toast-${t.kind}`} onClick={() => dropToast(t.id)} role="status">
          <div class="toast-title">{t.title}</div>
          {t.text && <div class="toast-text">{t.text}</div>}
        </div>
      ))}
    </div>
  );
}

function TabBar({ phone }: { phone: boolean }) {
  const run = game.sim!.s.run;
  const open = TABS.filter((t) => run.unlocked[`tab.${t.id}`] !== undefined);
  const tabs = phone ? [...open, { id: 'log' as Tab, name: 'Log', key: '', icon: 'log' as const }] : open;
  return (
    <nav class="tabbar" role="tablist" aria-label="Panels">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={ui.tab === t.id && ui.cell < 0}
          class={`tab ${ui.tab === t.id && ui.cell < 0 ? 'on' : ''}`}
          onClick={() => setUi({ tab: t.id, cell: -1 })}
          title={t.key ? `${t.name} (${t.key})` : t.name}
        >
          <span class="tab-icon" aria-hidden="true">
            <Icon name={t.icon} size={20} />
          </span>
          <span class="tab-name">{t.name}</span>
        </button>
      ))}
    </nav>
  );
}

/** One broken panel shouldn't take the rest of the interface with it. */
function Guard({ children, name }: { children: ComponentChildren; name: string }) {
  const [error, reset] = useErrorBoundary((e: unknown) => console.error(`The ${name} panel failed:`, e));
  if (error) {
    return (
      <div class="panel panel-error">
        <p class="error">This panel tripped over something. The game is still running.</p>
        <button type="button" class="btn btn-plain" onClick={reset}>
          Try again
        </button>
      </div>
    );
  }
  return <>{children}</>;
}

function PanelBody({ phone }: { phone: boolean }) {
  if (ui.cell >= 0) return <RoomCard />;
  switch (ui.tab) {
    case 'build':
      return <BuildPanel />;
    case 'tenants':
      return <TenantsPanel />;
    case 'shop':
      return <ShopPanel />;
    case 'upgrades':
      return <UpgradesPanel />;
    case 'guild':
      return <GuildPanel />;
    case 'ledger':
      return <LedgerPanel />;
    case 'collections':
      return <CollectionsPanel />;
    case 'log':
      return phone ? (
        <div class="panel">
          <Goals />
          <RaidLog limit={40} />
        </div>
      ) : (
        <BuildPanel />
      );
  }
}

function Dungeon() {
  // Stacked layout (map on top, panel below) for phones and portrait tablets; side by side above that.
  const phone = useMedia('(max-width: 900px)');
  const sim = game.sim!;
  if (ui.floor >= sim.s.run.floors.length) ui.floor = 0;
  // A tab can disappear with a new run.
  if (ui.tab !== 'log' && sim.s.run.unlocked[`tab.${ui.tab}`] === undefined) ui.tab = 'build';
  if (ui.tab === 'log' && !phone) ui.tab = 'build';
  const last = sim.s.run.log.at(-1);
  return (
    <div class={`game ${phone ? 'phone' : 'desktop'}`}>
      <TopBar />
      <main class="main">
        <MapView phone={phone} />
        {phone ? (
          <button type="button" class="ticker" onClick={() => setUi({ tab: 'log', cell: -1 })}>
            <Goals compact />
            {last && <span class="ticker-log">{last.text}</span>}
          </button>
        ) : (
          <div class="below-map">
            <RaidLog />
            <div class="side-notes">
              <NextStep />
            </div>
          </div>
        )}
      </main>
      <aside class="side">
        <TabBar phone={phone} />
        <div class="side-body">
          {phone && <MortTip />}
          <Guard name={ui.cell >= 0 ? 'room' : ui.tab}>
            <PanelBody phone={phone} />
          </Guard>
        </div>
      </aside>
    </div>
  );
}

export function App() {
  useRefresh();
  useEffect(() => wireControls(), []);
  const sim = game.sim;
  return (
    <>
      {!sim ? <Title /> : sim.s.meta.between ? <BetweenRuns /> : <Dungeon />}
      {sim && !sim.s.meta.between && (
        <>
          <LetterDialog />
          <EvictionDialog />
          <AwayDialog />
        </>
      )}
      {ui.modal === 'settings' && <SettingsDialog />}
      {ui.modal === 'help' && <HelpDialog />}
      {ui.modal === 'debug' && game.debug && sim && <DebugDialog />}
      <ConfirmDialog />
      <Toasts />
    </>
  );
}

/** Names of the things a run unlocks, for the title screen's teaser. */
export const unlockCount = UNLOCKS.length;
