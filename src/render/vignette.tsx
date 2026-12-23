/** Small framed scenes, 120 by 72, drawn in the season's inks: the towns up the road, and what each charter promises. */
import type { ComponentChildren } from 'preact';
import { C } from './art/palette';
import { Print } from './Print';
import { beams } from './scenes';

/** The frame. It fills whatever it's put in, and loses its edges rather than its middle. */
export const Vignette = ({ name, children }: { name: string; children: ComponentChildren }) => (
  <Print name={name} class="vignette" viewBox="0 0 120 72" fill={[0.5, 0.5]}>
    {children}
  </Print>
);

/** Sky, with the light coming from x, y. */
export const Sky = ({ x, y, c = 'var(--sky)' }: { x: number; y: number; c?: string }) => (
  <>
    <path d="M0 0h120v72H0z" fill={c} />
    <path d={beams(x, y, 18, 140)} fill={C.paper} fill-opacity="0.38" />
  </>
);
