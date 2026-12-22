/** The kingdom, drawn in SVG: your inn up close, or everyone you'll eventually be taking it from. */
import { useEffect, useMemo, useRef } from 'preact/hooks';
import { game } from '../../app/game';
import { reducedMotion } from '../../app/settings';
import { setUi, ui, type MapView } from '../../app/store';
import { REGIONS, rivalDef } from '../../data';
import { rivalsOpen } from '../../sim/rivals';
import { COAST_PATH, REGION_PATHS } from './geometry';
import { Home } from './Home';
import { Boat, Castle, GROUND, INK, Scenery, scatter } from './scenery';

const home = REGIONS.find((r) => r.id === 'home')!;

type Box = [number, number, number, number];
const VIEWS: Record<MapView, Box> = {
  home: [home.x - 160, home.y - 130, 325, 250],
  kingdom: [20, 20, 960, 690],
};

/** A red label over a castle: something is happening there. */
const Flag = ({ text }: { text: string }) => (
  <g transform="translate(0 -56)">
    <path d="M-31-8h62v15H4L0 12-4 7h-27z" fill="#b8321c" stroke="#fffaf0" stroke-width="1.2" />
    <text y="3" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">
      {text}
    </text>
  </g>
);

/** Which way is up, for landlords who ask. */
const Compass = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} aria-hidden="true">
    <path d="M0-26 5-5 26 0 5 5 0 26-5 5-26 0-5-5z" fill="#fffaf0" />
    <path d="M0-26 5-5 0 0zM26 0 5 5 0 0zM0 26-5 5 0 0zM-26 0-5-5 0 0z" fill="#f2b632" />
    <circle r="3.4" fill={INK} />
    <text y="-31" text-anchor="middle" font-size="13" font-weight="700" fill="#fffaf0">
      N
    </text>
  </g>
);

/** Sea, land, borders, scenery and castles. Whatever you've bought turns your colour. */
function Land({ live }: { live: boolean }) {
  const run = game.sim?.s.run;
  const yours = (id: string): boolean => run?.regions.includes(id) ?? false;
  const ownerOf = (r: (typeof REGIONS)[number]) => rivalDef(yours(r.id) ? 'you' : r.owner);
  // Once the rivals are dealing, tapping their land opens it in the panel.
  const pick = (id: string) => (live && game.sim && rivalsOpen(game.sim) ? () => setUi({ layer: 'rivals', region: id, tab: 'panel' }) : undefined);
  const spots = useMemo(
    () =>
      REGIONS.flatMap((r, i) =>
        r.id === 'home'
          ? // Leave room for the inn, the plots and the road.
            scatter(r, i + 1, 24, [[r.x, r.y - 20, 48], [r.x - 82, r.y - 28, 30], [r.x + 72, r.y - 60, 36], [r.x + 62, r.y + 36, 32], [r.x + 98, r.y + 40, 34], [r.x + 100, r.y + 10, 22], [r.x - 50, r.y + 24, 20], [r.x + 46, r.y + 30, 20]])
          : scatter(r, i + 1, 13, [[r.x, r.y - 8, 34], [home.x, home.y, 100]]),
      ).sort((a, b) => a.y - b.y),
    [],
  );
  return (
    <>
      <defs>
        <clipPath id="land">
          <path d={COAST_PATH} />
        </clipPath>
        <pattern id="waves" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M0 20a20 20 0 0 1 40 0M8 20a12 12 0 0 1 24 0M-20 40a20 20 0 0 1 40 0M-12 40a12 12 0 0 1 24 0M20 40a20 20 0 0 1 40 0M28 40a12 12 0 0 1 24 0" fill="none" stroke="#7fc0bd" stroke-opacity="0.22" stroke-width="1.6" />
        </pattern>
      </defs>
      <rect x="-1500" y="-1500" width="4000" height="3700" fill="#1f7179" />
      <rect x="-1500" y="-1500" width="4000" height="3700" fill="url(#waves)" />
      <path d={COAST_PATH} fill="none" stroke="#5fb0ad" stroke-width="30" stroke-linejoin="round" />
      {/* The board's thickness, then its edge. */}
      <path d={COAST_PATH} transform="translate(5 9)" fill={INK} stroke={INK} stroke-width="12" stroke-linejoin="round" opacity="0.35" />
      <path d={COAST_PATH} fill="#a9c96f" stroke="#fffaf0" stroke-width="12" stroke-linejoin="round" />
      <g clip-path="url(#land)">
        {REGIONS.map((r) => (
          <g key={r.id} onClick={r.owner === 'you' ? undefined : pick(r.id)}>
            <path d={REGION_PATHS[r.id]} fill={GROUND[r.terrain]} />
            {r.owner !== 'you' && <path d={REGION_PATHS[r.id]} fill={ownerOf(r).color} opacity={yours(r.id) ? 0.5 : 0.26} />}
          </g>
        ))}
        {REGIONS.map((r) => (
          <path key={r.id} d={REGION_PATHS[r.id]} fill="none" stroke="#fffaf0" stroke-width="3" stroke-linejoin="round">
            <title>{r.owner === 'you' || yours(r.id) ? `${r.name}: yours` : `${r.name}: ${rivalDef(r.owner).name}`}</title>
          </path>
        ))}
        {/* Two rivers down from the mountains. */}
        <g fill="none" stroke="#2f8c93" stroke-linecap="round" stroke-linejoin="round">
          <path d="M470 130C430 180 440 230 420 280S330 330 330 390 225 440 215 500 120 540 90 540" stroke-width="7" />
          <path d="M720 190C690 240 680 270 665 330S690 440 650 500 640 590 630 690" stroke-width="7" />
        </g>
        {REGIONS.filter((r) => r.owner === 'you' || yours(r.id)).map((r) => (
          <path key={r.id} d={REGION_PATHS[r.id]} fill="none" stroke={rivalDef('you').color} stroke-width="5" stroke-linejoin="round" />
        ))}
      </g>
      {spots.map((s) => (
        <Scenery key={s.key} spot={s} />
      ))}
      <Compass x={905} y={680} />
      <g transform="translate(385 715)">
        <Boat />
      </g>
      <g transform="translate(772 694)">
        <Boat />
      </g>
      {REGIONS.filter((r) => r.owner !== 'you').map((r) => {
        const owner = ownerOf(r);
        const w = r.name.length * 5.6 + 14;
        return (
          <g key={r.id} transform={`translate(${r.x} ${r.y})`} class={pick(r.id) ? 'castle' : undefined} onClick={pick(r.id)}>
            <title>{yours(r.id) ? `${r.name}: yours` : `${r.name}: ${owner.name} (${owner.leader})`}</title>
            <Castle color={owner.color} />
            <rect x={-w / 2} y="5" width={w} height="16" fill={yours(r.id) ? '#b8321c' : '#fffaf0'} />
            <rect x={-w / 2} y="21" width={w} height="3.5" fill={yours(r.id) ? INK : owner.color} />
            <text y="16.6" text-anchor="middle" font-size="10.5" font-weight="700" fill={yours(r.id) ? '#fff' : INK}>
              {r.name}
            </text>
            {(run?.war?.region === r.id || run?.priceWar?.region === r.id) && <Flag text={run.war?.region === r.id ? 'Attacking' : 'Price war'} />}
            {run?.raid?.region === r.id && <Flag text="Raid!" />}
          </g>
        );
      })}
    </>
  );
}

/** Glides the camera between views by rewriting the viewBox. */
function useCamera(view: MapView) {
  const ref = useRef<SVGSVGElement | null>(null);
  const box = useRef<Box>([...VIEWS[view]]);
  useEffect(() => {
    const from: Box = [...box.current];
    const to = VIEWS[view];
    const start = performance.now();
    const length = reducedMotion(game.settings) ? 1 : 650;
    let raf = 0;
    const move = (t: number): void => {
      const k = Math.min(1, Math.max(0, (t - start) / length));
      const eased = k * k * (3 - 2 * k);
      box.current = from.map((v, i) => v + (to[i]! - v) * eased) as Box;
      ref.current?.setAttribute('viewBox', box.current.join(' '));
      if (k < 1) raf = requestAnimationFrame(move);
    };
    raf = requestAnimationFrame(move);
    return () => cancelAnimationFrame(raf);
  }, [view]);
  return { ref, initial: box.current.join(' ') };
}

/** `backdrop` is the title screen's copy: the whole kingdom, with nothing to press. */
export function KingdomMap({ backdrop = false }: { backdrop?: boolean }) {
  const view = backdrop ? 'kingdom' : ui.view;
  const camera = useCamera(view);
  const scroller = useRef<HTMLDivElement | null>(null);
  // On a tall, narrow screen the whole kingdom is wider than the screen: start the swipe at your inn.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const [left, , width] = VIEWS.kingdom;
    el.scrollLeft = view === 'kingdom' && !backdrop ? ((home.x - left) / width) * el.scrollWidth - el.clientWidth / 2 : 0;
  }, [view]);
  return (
    <div class="map">
      <div ref={scroller} class={`map-scroll ${!backdrop && view === 'kingdom' ? 'whole' : ''}`}>
        <svg
          ref={camera.ref}
          viewBox={camera.initial}
          preserveAspectRatio={backdrop ? 'xMidYMid slice' : 'xMidYMid meet'}
          role="img"
          aria-label="Map of the kingdom. Your inn stands at Flagon’s End, among five rivals’ regions."
        >
          <Land live={!backdrop} />
          <Home x={home.x} y={home.y} />
        </svg>
      </div>
      {!backdrop && (
        <div class="map-views" role="group" aria-label="Map view">
          {(['home', 'kingdom'] as const).map((v) => (
            <button key={v} type="button" class={view === v ? 'on' : ''} aria-pressed={view === v} onClick={() => setUi({ view: v })}>
              {v === 'home' ? 'My inn' : 'Kingdom'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
