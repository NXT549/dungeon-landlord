import { useEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { subscribeUi } from '../app/store';
import { num as rawNum, clock } from '../sim/format';

/** Re-renders the component whenever the game ticks the interface or the view state changes. */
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

/** Big numbers in the player's chosen style. */
export const num = (n: number): string => rawNum(n, game.settings.numbers);
export { clock };
