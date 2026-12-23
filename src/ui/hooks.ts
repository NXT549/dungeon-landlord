import type { RefObject } from 'preact';
import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { subscribeUi } from '../app/store';

/** Draws the component again whenever the game moves on or the player looks at something else. */
export function useRefresh(): void {
  const [, setN] = useState(0);
  useEffect(() => {
    const bump = (): void => setN((n) => n + 1);
    const a = game.subscribe(bump);
    const b = subscribeUi(bump);
    return () => {
      a();
      b();
    };
  }, []);
}

/** True a moment after `on` is: the browser gets to show whatever is quick to draw before it's asked for the rest. */
export function useSoon(on: boolean): boolean {
  const [ready, set] = useState(false);
  useEffect(() => set(on), [on]); // An effect runs once the frame is on the screen.
  return on && ready;
}

export function useMedia(query: string): boolean {
  const [matches, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const check = (): void => set(list.matches);
    check();
    list.addEventListener('change', check);
    return () => list.removeEventListener('change', check);
  }, [query]);
  return matches;
}

/** How big an element is, kept up to date. */
export function useSize(ref: RefObject<HTMLElement | null>): [width: number, height: number] {
  const [size, set] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = (): void => {
      const { clientWidth: w, clientHeight: h } = el;
      // Out of sight, it keeps the size it had.
      if (w > 0 && h > 0) set((old) => (old[0] === w && old[1] === h ? old : [w, h]));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return size;
}
