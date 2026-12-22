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

/** Big numbers in the player's chosen style. */
export const num = (n: number): string => rawNum(n, game.settings.numbers);
export { clock };
