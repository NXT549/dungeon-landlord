/** The kingdom: your inn up close, or everyone you'll eventually be taking it from. */
import type { RefObject } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { game } from '../../app/game';
import { reducedMotion } from '../../app/settings';
import { setUi, ui, type MapView } from '../../app/store';
import type { LayerId } from '../../data/types';
import { rivalsOpen } from '../../sim/rivals';
import { openScreens } from '../control';
import { Bustle, ROUTES } from './Bustle';
import { Home, home, homeNow, type HomeProps } from './Home';
import { Land, Names } from './Land';

type Box = [x: number, y: number, width: number, height: number];

const VIEWS: Record<MapView, Box> = {
  home: [home.x - 160, home.y - 128, 325, 250],
  kingdom: [14, 14, 972, 716],
};

const GLIDE_MS = 700;

/** Where a view ends up in a frame this size: pixels to a map unit, and where the map's 0,0 lands. */
function fit([x, y, w, h]: Box, width: number, height: number, cover = false): { scale: number; x: number; y: number } {
  const scale = (cover ? Math.max : Math.min)(width / w, height / h);
  return { scale, x: (width - w * scale) / 2 - x * scale, y: (height - h * scale) / 2 - y * scale };
}

/** How big an element is, kept up to date. */
function useSize(ref: RefObject<HTMLDivElement | null>): [number, number] {
  const [size, set] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = (): void => {
      const { offsetWidth: w, offsetHeight: h } = el;
      set((old) => (old[0] === w && old[1] === h ? old : [w, h]));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return size;
}

/** Your patch's moving parts, scaled to lie over a board drawn at `view`. */
function Over({ stage, view, cover, inn }: { stage: RefObject<HTMLDivElement | null>; view: Box; cover?: boolean; inn: HomeProps }) {
  const [w, h] = useSize(stage);
  const at = fit(view, w, h, cover);
  return (
    <div class="map-bustle" style={{ transform: `translate(${at.x}px,${at.y}px) scale(${at.scale})` }} aria-hidden="true">
      <style>{ROUTES}</style>
      {w > 0 && <Bustle inn={inn} moving={!reducedMotion(game.settings)} />}
    </div>
  );
}

/**
 * Moves between the two views by sliding the finished picture of the kingdom about, which costs next to
 * nothing. Drawing it afresh for every frame would not: `shown` is the view it's really drawn at, and changes
 * only when the picture is standing still.
 */
function useGlide(view: MapView) {
  const [shown, show] = useState(view);
  const frame = useRef<HTMLDivElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const glide = useRef<Animation | null>(null);
  const settled = useRef<MapView | null>(null);

  useLayoutEffect(() => {
    const box = frame.current;
    const el = stage.current;
    if (!box || !el) return;
    const quick = reducedMotion(game.settings) || settled.current === null;
    if (view !== shown && (view === 'kingdom' || quick)) return show(view); // Drawn next, and this runs again.
    if (view === 'home' && shown === 'home') {
      glide.current?.cancel();
      glide.current = null;
      settled.current = 'home';
      return;
    }
    // On a tall, narrow screen the whole kingdom is wider than the screen: start the swipe at your inn.
    const wide = fit(VIEWS.kingdom, el.offsetWidth, el.offsetHeight);
    if (view === 'kingdom' && settled.current !== 'kingdom') box.scrollLeft = wide.x + home.x * wide.scale - box.clientWidth / 2;
    settled.current = view;
    if (quick) return;
    // What the kingdom has to do to look just like the view from home.
    const near = fit(VIEWS.home, box.clientWidth, box.clientHeight);
    const k = near.scale / wide.scale;
    const closeUp = `translate(${near.x + box.scrollLeft - k * wide.x}px, ${near.y - k * wide.y}px) scale(${k})`;
    const now = glide.current ? getComputedStyle(el).transform : view === 'kingdom' ? closeUp : 'none';
    glide.current?.cancel();
    const move = el.animate([{ transform: now }, { transform: view === 'home' ? closeUp : 'none' }], {
      duration: GLIDE_MS,
      easing: 'cubic-bezier(.45,.05,.25,1)',
      fill: 'forwards',
    });
    glide.current = move;
    box.classList.add('gliding');
    move.onfinish = () => {
      box.classList.remove('gliding');
      if (view === 'home') show('home');
      else {
        move.cancel();
        glide.current = null;
      }
    };
  }, [view, shown]);
  return { shown, frame, stage };
}

/** Tapping a building opens the books for it. */
function visit(e: Event): void {
  const layer = (e.target as Element).closest('[data-layer]')?.getAttribute('data-layer') as LayerId | undefined;
  if (layer && game.sim && openScreens(game.sim).includes(layer)) setUi({ layer, tab: 'panel' });
}

/** The title screen's copy: the brochure version, with nothing to press. */
export function Backdrop({ view = VIEWS.kingdom }: { view?: Box }) {
  const stage = useRef<HTMLDivElement>(null);
  const inn = homeNow(null);
  return (
    <div ref={stage} class="map map-stage" aria-hidden="true">
      <svg viewBox={view.join(' ')} preserveAspectRatio="xMidYMid slice">
        <Land held="" live={false} />
        <Home {...inn} />
        <Names held="" live={false} close={view[2] < 500} />
      </svg>
      <Over stage={stage} view={view} cover inn={inn} />
    </div>
  );
}

export function KingdomMap({ hidden = false }: { hidden?: boolean }) {
  const { shown, frame, stage } = useGlide(ui.view);
  const sim = game.sim;
  const inn = homeNow(sim);
  const held = sim?.s.run.regions.join(' ') ?? '';
  const live = sim !== null && rivalsOpen(sim);
  return (
    <div class="map" hidden={hidden}>
      <div ref={frame} class={`map-scroll ${shown === 'kingdom' ? 'whole' : ''}`}>
        <div ref={stage} class="map-stage">
          <svg
            viewBox={VIEWS[shown].join(' ')}
            role="img"
            aria-label="Map of the kingdom. Your inn stands at Flagon’s End, among five rivals’ regions."
          >
            <Land held={held} live={live} />
            <g class="patch" onClick={visit}>
              <Home {...inn} />
            </g>
            <Names held={held} live={live} close={shown === 'home'} />
          </svg>
          <Over stage={stage} view={VIEWS[shown]} inn={inn} />
        </div>
      </div>
      <div class="map-views" role="group" aria-label="Map view">
        {(['home', 'kingdom'] as const).map((v) => (
          <button key={v} type="button" class={ui.view === v ? 'on' : ''} aria-pressed={ui.view === v} onClick={() => setUi({ view: v })}>
            {v === 'home' ? 'My inn' : 'Kingdom'}
          </button>
        ))}
      </div>
    </div>
  );
}
