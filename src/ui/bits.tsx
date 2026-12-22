/** Small shared pieces: money, portraits, progress bars and the pictures on the cards. */
import type { BusinessDef, CreatureArt, Effect } from '../data/types';
import { BUSINESSES } from '../data';
import { faceOf, portraitUrl } from '../render/art';
import { Badge, type BadgeName } from './art/Badge';
import { Scene } from './art/scenes';
import { num } from './hooks';
import { still } from './still';

/** An amount of money, with its coin. */
export function Gold({ n, sign = '' }: { n: number; sign?: string }) {
  return (
    <span class="gold">
      {sign}
      <i class="coin" aria-hidden="true" />
      {num(n)}
      <span class="sr"> gold</span>
    </span>
  );
}

/** Somebody's head and shoulders, in a frame. */
export const Bust = still<{ art: CreatureArt; size?: number }>(({ art, size = 46 }) => {
  const [x, y, across] = faceOf(art);
  const k = 100 / across;
  return (
    <span class="bust" style={{ width: `${size}px`, height: `${size}px` }} aria-hidden="true">
      <img src={portraitUrl(art)} alt="" draggable={false} style={{ width: `${64 * k}%`, left: `${-x * k}%`, top: `${-y * k}%` }} />
    </span>
  );
});

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const share = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <div class="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-label={label}>
      <div class="meter-fill" style={{ width: `${share * 100}%` }} />
    </div>
  );
}

/** The picture on a deed: the wares, or whoever lives there, at home. */
export const Picture = still<{ b: BusinessDef }>(({ b }) => {
  const scene = b.icon ?? b.scene;
  return (
    <span class="picture" aria-hidden="true">
      {scene && <Scene id={scene} />}
      {b.art && <img src={portraitUrl(b.art)} alt="" draggable={false} />}
    </span>
  );
});

/** What an improvement improves, in a picture. */
export const Subject = still<{ effect: Effect | undefined; layer: string }>(({ effect, layer }) => {
  const biz = BUSINESSES.find((b) => effect?.stat.endsWith(`.${b.id}`));
  return (
    <span class="subject" style={{ '--c': biz?.color }}>
      {biz ? <Picture b={biz} /> : <Badge name={layer as BadgeName} size={36} />}
    </span>
  );
});

const House = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M1.5 7h10v7h-10z" fill="#23694e" />
    <path d="M8.5 7h3v7h-3z" fill="#123e2d" />
    <path d="M0 7.8 6.5 1 13 7.8z" fill="#2f8562" />
    <path d="M6.5 1 13 7.8H8.7z" fill="#174a36" />
    <path d="M3.7 14v-3.8h2.8V14z" fill="#ffe9b0" />
  </g>
);

const Hotel = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M1.5 6h17v8h-17z" fill="#c93a22" />
    <path d="M14.5 6h4v8h-4z" fill="#8f2513" />
    <path d="M0 6.8 3.5.5h13L20 6.8z" fill="#e35b43" />
    <path d="M13 .5h3.5L20 6.8h-4.5z" fill="#a5301d" />
    <path d="M4 8h2v2H4zM7.5 8h2v2h-2zM11 8h2v2h-2zM4 11.3h2v2H4zM11 11.3h2v2h-2zM7.5 14v-2.7h2V14z" fill="#ffe1a0" />
  </g>
);

/** Milestones, as they'd look on a board: a house for each one, and a hotel for every five. */
export const Houses = still<{ n: number }>(({ n }) => {
  const hotels = Math.floor(n / 5);
  const drawn = Math.min(hotels, 3);
  const width = drawn * 21 + (n % 5) * 14;
  if (n === 0) return null;
  return (
    <span class="houses" title={`${n} ${n === 1 ? 'milestone' : 'milestones'} reached. A house for each one, and a hotel for every five.`}>
      {hotels > 3 && <b>{hotels} ×</b>}
      <svg viewBox={`0 0 ${hotels > 3 ? 21 + (n % 5) * 14 : width} 14`} height="15" aria-hidden="true">
        {Array.from({ length: hotels > 3 ? 1 : drawn }, (_, i) => (
          <Hotel key={i} x={i * 21} />
        ))}
        {Array.from({ length: n % 5 }, (_, i) => (
          <House key={i} x={(hotels > 3 ? 1 : drawn) * 21 + i * 14} />
        ))}
      </svg>
      <span class="sr">{n} milestones reached</span>
    </span>
  );
});
