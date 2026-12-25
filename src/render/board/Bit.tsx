/** One moving thing, and the two or three that turn up wherever there's a chimney. */
import type { ComponentChildren } from 'preact';
import { C } from '../art/palette';
import { scallop } from '../art/strokes';
import { still } from '../still';
import './movers.css';

interface BitProps {
  x?: number;
  y?: number;
  /** A route to follow, by the name of its keyframes, with how long it takes and how far along to start. */
  path?: string;
  seconds?: number;
  late?: number;
  /** A class that does something to the picture itself: hop, turn, rise. */
  motion?: string;
  /** Whatever the motion needs to know, as CSS variables. */
  vars?: Record<string, string>;
  /** Goes on when the clock stops: weather, birds, and news on its way up. */
  free?: boolean;
  /** Something carried half the way round and not the other half. */
  load?: ComponentChildren;
  children: ComponentChildren;
}

/**
 * One moving thing. Each is a small picture of its own rather than part of a big one, and only ever slides, turns or
 * fades: the graphics card does that alone, without the page lifting a finger.
 */
export const Bit = ({ x = 0, y = 0, path, seconds = 0, late = 0, motion, vars, free = false, load, children }: BitProps) => (
  <div class={free ? 'bit free' : 'bit'} style={path ? { animation: `${path} ${seconds}s linear ${-late}s infinite` } : { left: `${x}px`, top: `${y}px` }}>
    {load ? (
      <div class={motion}>
        <svg>{children}</svg>
        <svg class="load" style={{ animation: `load ${seconds}s linear ${-late}s infinite` }}>
          {load}
        </svg>
      </div>
    ) : (
      <svg class={motion} style={motion && !path ? { ...vars, animationDelay: `${-late}s` } : undefined}>
        {children}
      </svg>
    )}
  </div>
);

/** Goes up, gets thinner, and is somebody else's. */
export const Smoke = still<{ x: number; y: number; c?: string; late?: number; size?: number }>(({ x, y, c = C.paper, late = 0, size = 1 }) => (
  <div class="bit free" style={{ left: `${x}px`, top: `${y}px` }}>
    {[0, 1.35].map((more) => (
      <svg key={more} class="rise" style={{ animationDelay: `${-late - more}s` }}>
        <path d={scallop(0, 0, 3 * size, 2.4 * size, 7)} fill={c} />
      </svg>
    ))}
  </div>
));
