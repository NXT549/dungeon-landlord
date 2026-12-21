import { useEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { subscribeUi } from '../app/store';
import { num as rawNum, pct, clock } from '../sim/format';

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
export const gold = (n: number): string => `${num(n)}g`;
export { pct, clock };

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${num(n)} ${n === 1 ? one : many}`;
}

/** Seconds of game time from ticks. */
export const secondsOf = (ticks: number): number => ticks / 10;
