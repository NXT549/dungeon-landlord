/** Pieces shared by the business cards and the dungeon's floors. */
import { useEffect, useRef } from 'preact/hooks';
import { game } from '../../app/game';
import type { BusinessDef } from '../../data/types';
import { cycleSeconds, cycleTicks, managed } from '../../sim/business';
import type { Line } from '../../sim/types';
import { Meter } from '../bits';
import { num } from '../hooks';
import { Icon } from '../Icon';

/** The bar fills every frame, so it's drawn straight to the page rather than re-rendered. */
export function CycleFill({ b }: { b: BusinessDef }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const draw = (): void => {
      raf = requestAnimationFrame(draw);
      const sim = game.sim;
      const el = ref.current;
      if (!sim || !el) return;
      const t = sim.s.run.timers[b.id];
      // Too quick to watch: show it as a steady stream.
      const stream = managed(sim, b.id) && cycleSeconds(sim, b) < 0.3;
      const share = stream ? 1 : t === undefined ? 0 : Math.min(1, (t + game.frac) / cycleTicks(sim, b));
      el.style.transform = `scaleX(${share})`;
      el.classList.toggle('stream', stream);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [b.id]);
  return <span ref={ref} class="cycle-fill" />;
}

/** Where a payment comes from, for the tooltip. */
export function breakdown(lines: Line[]): string {
  return lines.map((l) => (l.op === '=' ? `${l.label} = ${num(l.value)}` : `${l.label}: ${l.op === 'x' ? '×' : '+'}${Number(l.value.toFixed(2))}`)).join('\n');
}

/** Something not open yet: something to aim at. */
export function Teaser({ name, note, need }: { name: string; note: string; need?: number }) {
  const earned = game.sim!.s.run.earned;
  return (
    <article class="teaser">
      <Icon name="lock" size={22} />
      <div>
        <h3>{name}</h3>
        <p>{note}</p>
        {need !== undefined && (
          <>
            <Meter value={earned} max={need} label={`Gold earned towards ${name}`} />
            <small>
              {num(Math.min(earned, need))} of {num(need)} earned
            </small>
          </>
        )}
      </div>
    </article>
  );
}

export const earnedToOpen = (b: BusinessDef | undefined): number | undefined => (b?.opens && 'earned' in b.opens ? b.opens.earned : undefined);
