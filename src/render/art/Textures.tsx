/**
 * What the pictures share: the printed textures as SVG patterns, the board's trees, and the goods. Mounted once, at the top of the
 * page, for whatever is drawn live, and given to the press for everything else.
 */
import { GroundDefs } from '../board/Ground';
import { PieceDefs } from '../board/pieces';
import { SeaDefs } from '../board/Sea';
import { newCase, platesIn, type Case, type Plates } from '../press';
import { SEASONS } from '../seasons';
import { still } from '../still';
import { GoodDefs } from './goods';
import { C } from './palette';
import { WEAVES, type Weave } from './weaves';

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

let plates: Plates | undefined;
let last: { season: number; it: Case } | undefined;

/** The press's things for one season. Last season's are thrown out: it's a year before anybody wants them. */
export function caseFor(season: number): Case {
  plates ??= platesIn(<Textures />);
  if (last?.season !== season) last = { season, it: newCase(SEASONS[season]!, plates) };
  return last.it;
}
