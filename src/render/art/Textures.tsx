/** What the pictures share: the printed textures as SVG patterns, the board's trees, and the goods. Mounted once, at the top of the page. */
import { GroundDefs } from '../board/Ground';
import { PieceDefs } from '../board/pieces';
import { SeaDefs } from '../board/Sea';
import { still } from '../still';
import { GoodDefs } from './goods';
import { C } from './palette';
import { WEAVES, type Weave, type WeaveName } from './weaves';

export const Textures = still(() => (
  <svg class="textures" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      {Object.entries<Weave>(WEAVES).map(([name, t]) => (
        <pattern
          key={name}
          id={`t-${name}`}
          width={t.w}
          height={t.h}
          patternUnits="userSpaceOnUse"
          patternTransform={t.turn ? `rotate(${t.turn})` : undefined}
        >
          {t.tint && <path d={`M0 0h${t.w}v${t.h}H0z`} fill={C.ink} fill-opacity={t.tint} />}
          <path d={t.d} fill="none" stroke={t.color ?? C.ink} stroke-width={t.width} stroke-opacity={t.ink} stroke-linecap="round" />
        </pattern>
      ))}
      <SeaDefs />
      <GroundDefs />
    </defs>
    <PieceDefs />
    <GoodDefs />
  </svg>
));

/** One of the textures, laid over the whole of whatever it's put in. */
export const Print = still<{ weave: WeaveName; scale?: number }>(({ weave, scale = 1 }) => (
  <svg class="print" aria-hidden="true">
    <rect width="100%" height="100%" fill={`url(#t-${weave})`} transform={`scale(${scale})`} />
  </svg>
));
