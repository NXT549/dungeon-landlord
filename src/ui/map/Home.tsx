/**
 * Your patch: an inn that grows as you buy, customers on the road, and the plots that later layers
 * will build on. Coordinates are relative to the inn's front door.
 */
import { useEffect, useState } from 'preact/hooks';
import { game } from '../../app/game';
import { reducedMotion } from '../../app/settings';
import { BUSINESSES } from '../../data';
import { owned } from '../../sim/business';
import { num } from '../hooks';
import { House, INK } from './scenery';

/** How grand the building is, from the total number of things you own. */
const grandeur = (total: number): number => (total >= 150 ? 3 : total >= 60 ? 2 : total >= 15 ? 1 : 0);

const Window = ({ x, y, lit }: { x: number; y: number; lit: boolean }) => (
  <g>
    <rect x={x} y={y} width="6" height="6" rx="1" fill={lit ? '#ffd34d' : '#5b6b93'} stroke={INK} stroke-width="0.9" />
    <path d={`M${x + 3} ${y}v6M${x} ${y + 3}h6`} stroke={INK} stroke-width="0.6" />
  </g>
);

function Inn({ moving }: { moving: boolean }) {
  const sim = game.sim;
  const total = sim ? BUSINESSES.reduce((n, b) => n + (b.layer === 'inn' ? owned(sim, b.id) : 0), 0) : 80;
  const size = grandeur(total);
  const stew = sim ? owned(sim, 'stew') > 0 : true;
  const rooms = sim ? owned(sim, 'rooms') : 10;
  const stage = sim ? owned(sim, 'stage') > 0 : false;
  const top = size >= 1 ? -40 : -26;
  const lit = (i: number): boolean => rooms > i * 4;
  return (
    <g stroke-linejoin="round">
      <ellipse cy="2" rx={size >= 2 ? 52 : 32} ry="6" fill="#0004" />
      {size >= 3 && (
        <g stroke={INK} stroke-width="1.2">
          <path d="M-47 0v-56h18V0z" fill="#e9d6ae" />
          <path d="M-50-55-38-76-26-55z" fill="#2f74b8" />
          <path d="M-38-76v-12" />
          <path d="M-38-88h13l-3 4 3 4h-13z" fill="#ff8a1f" />
          <Window x={-41} y={-48} lit />
          <Window x={-41} y={-32} lit />
        </g>
      )}
      {size >= 2 && (
        <g stroke={INK} stroke-width="1.2">
          <path d="M20 0v-26h28V0z" fill="#fbe9c6" />
          <path d="M17-25 34-40 52-25z" fill="#c9482f" />
          <Window x={26} y={-19} lit={lit(3)} />
          <Window x={37} y={-19} lit={lit(4)} />
        </g>
      )}
      <g stroke={INK} stroke-width="1.2">
        <path d={`M12 ${top - 2}v-14h7v19z`} fill="#9a7b6a" />
        <path d={`M-23 0V${top}h46V0z`} fill="#fbe9c6" />
        {size >= 1 && <path d="M-25-21h50v3h-50z" fill="#8a5a34" />}
        <path d={`M-29 ${top + 2} 0 ${top - 22} 29 ${top + 2}z`} fill="#e2533a" />
        <path d={`M-29 ${top + 2}h58`} />
      </g>
      {size >= 1 && (
        <>
          <Window x={-17} y={-34} lit={lit(0)} />
          <Window x={-3} y={-34} lit={lit(1)} />
          <Window x={11} y={-34} lit={lit(2)} />
        </>
      )}
      <Window x={-17} y={-15} lit />
      <Window x={11} y={-15} lit />
      <path d="M-5 0v-10a5 5 0 0 1 10 0V0z" fill="#7a4b2a" stroke={INK} stroke-width="1.2" />
      {/* The sign with the mug on it. */}
      <g transform="translate(-30 -12)" stroke={INK} stroke-width="1">
        <path d="M0 12v-16h8" fill="none" />
        <rect x="2" y="-3" width="10" height="9" rx="1.5" fill="#ffd34d" />
        <path d="M5 0h3v4H5zM8 1h1.5v2H8" fill="#fff" stroke-width="0.6" />
      </g>
      {stage && (
        <g>
          <path d="M-23-23q11 7 23 0t23 0" fill="none" stroke={INK} stroke-width="0.8" />
          {[-17, -9, 6, 14].map((x, i) => (
            <path key={x} d={`M${x} -20l3 6 3-6z`} fill={['#8f55dd', '#2fb67c', '#ffd34d', '#2f9be0'][i]} />
          ))}
          <text x="34" y="-46" class={moving ? 'note' : ''} font-size="13" fill="#8f55dd">
            ♪
          </text>
        </g>
      )}
      {stew && moving && (
        <g fill="#fff" opacity="0.85">
          {[0, 1, 2].map((i) => (
            <circle key={i} class="smoke" style={{ animationDelay: `${i * 0.9}s` }} cx="15.5" cy={top - 20} r="3.5" />
          ))}
        </g>
      )}
    </g>
  );
}

/** A traveller walking up the road to the door. */
function Walker({ i }: { i: number }) {
  const colors = ['#e5533d', '#139f9a', '#8f55dd', '#2f74e0', '#f2a51f', '#3f9b46'];
  return (
    <g>
      <animateMotion dur={`${7 + (i % 3)}s`} begin={`${i * -1.7}s`} repeatCount="indefinite" {...{ path: i % 2 ? 'M-90 34C-50 26-14 24 0 6' : 'M92 30C54 30 12 26 0 6' }} />
      <ellipse cy="1" rx="3.4" ry="1.2" fill="#0004" />
      <path d="M-3 0-2-7h4l1 7z" fill={colors[i % colors.length]} stroke={INK} stroke-width="0.8" />
      <circle cy="-9.5" r="2.8" fill="#f1c59e" stroke={INK} stroke-width="0.8" />
    </g>
  );
}

/** A building in the town, bigger once there are plenty of its kind. */
function TownBuilding({ id, x, y, n }: { id: string; x: number; y: number; n: number }) {
  const s = n >= 50 ? 1.3 : n >= 10 ? 1.12 : 0.95;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} stroke-width="1" stroke-linejoin="round">
      <ellipse cy="1" rx="13" ry="3" fill="#0004" stroke="none" />
      {id === 'market' && (
        <>
          <path d="M-10 0v-11M10 0v-11" fill="none" />
          <path d="M-11 0v-5h22v5z" fill="#c98a45" />
          <path d="M-13-10-9-17H9l4 7z" fill="#fff" />
          <path d="M-5-17-6-10h6v-7zM5-17 6-10H0" fill="#e5533d" />
          <circle cx="-4" cy="-6.5" r="1.8" fill="#e5533d" />
          <circle cx="1" cy="-6.5" r="1.8" fill="#ffb52e" />
          <circle cx="6" cy="-6.5" r="1.8" fill="#7fd35a" />
        </>
      )}
      {id === 'smithy' && (
        <>
          <path d="M5-13v-10h5v13z" fill="#9a7b6a" />
          <path d="M-11 0v-12h22V0z" fill="#a9a29a" />
          <path d="M-13-11-4-20h13l5 9z" fill="#4c5470" />
          <path d="M-7 0v-7h7v7z" fill="#ff8a1f" />
          <path d="M3-5h7v2H8v3H5v-3H3z" fill="#46506b" />
        </>
      )}
      {id === 'apothecary' && (
        <>
          <path d="M-9 0v-15h18V0z" fill="#e4f1f7" />
          <path d="M-11-14 0-25l11 11z" fill="#2f9be0" />
          <path d="M-3 0v-7h6v7z" fill="#7a4b2a" />
          <circle cy="-12" r="3.2" fill="#7fd35a" />
        </>
      )}
      {id === 'bank' && (
        <>
          <path d="M-12 0v-3h24v3z" fill="#e8d9a8" />
          <path d="M-9-3v-10h3v10zM-1.5-3v-10h3v10zM6-3v-10h3v10z" fill="#fff" />
          <path d="M-13-13 0-22l13 9z" fill="#ffd34d" />
        </>
      )}
    </g>
  );
}

const TOWN_SPOTS: Record<string, [number, number]> = { market: [70, 23], smithy: [100, 15], apothecary: [82, 54], bank: [110, 46] };

/** The town: empty plot until it opens, then whatever you've built. */
function Town() {
  const sim = game.sim;
  const built = sim ? BUSINESSES.filter((b) => b.layer === 'town' && owned(sim, b.id) > 0) : [];
  if (!sim || built.length === 0) return <Plot x={62} y={36} label="Town" />;
  return (
    <g>
      {built.map((b) => (
        <TownBuilding key={b.id} id={b.id} x={TOWN_SPOTS[b.id]![0]} y={TOWN_SPOTS[b.id]![1]} n={owned(sim, b.id)} />
      ))}
      <g transform="translate(92 68)">
        <rect x="-19" y="-6" width="38" height="11" rx="5.5" fill="#1b2440" />
        <text y="2.4" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">
          Town
        </text>
      </g>
    </g>
  );
}

/** The guild: a couple of empty houses until someone signs up, then a hall with a banner. */
function Guild() {
  const sim = game.sim;
  const members = sim ? BUSINESSES.reduce((n, b) => n + (b.layer === 'guild' ? owned(sim, b.id) : 0), 0) : 0;
  const size = members >= 150 ? 1.3 : members >= 50 ? 1.15 : 1;
  return (
    <g transform="translate(-82 -28)">
      {members === 0 ? (
        <>
          <g transform="translate(-9 4)" opacity="0.75">
            <House roof="#8b8f99" />
          </g>
          <g transform="translate(9 0)" opacity="0.75">
            <House roof="#8b8f99" />
          </g>
        </>
      ) : (
        <g transform={`translate(0 6) scale(${size})`} stroke={INK} stroke-width="1.1" stroke-linejoin="round">
          <path d="M-17 0v-19h34V0z" fill="#d9cdea" />
          <path d="M-21-18 0-34l21 16z" fill="#6b4a8a" />
          <path d="M-5 0v-9a5 5 0 0 1 10 0v9z" fill="#4a2f22" />
          <path d="M0-34v-12" fill="none" />
          <path d="M0-46h13l-3 4 3 4H0z" fill="#ffd34d" />
          <path d="M-13-14h6v6h-6zM7-14h6v6H7z" fill="#ffd34d" />
        </g>
      )}
      <rect x="-18" y="8" width="36" height="11" rx="5.5" fill="#1b2440" />
      <text y="16.4" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">
        Guild
      </text>
    </g>
  );
}

/** The dungeon's mouth, in a rocky knoll behind the inn: a pennant for every floor that's open. */
function Dungeon({ moving }: { moving: boolean }) {
  const sim = game.sim;
  const floors = sim ? BUSINESSES.filter((b) => b.floor && owned(sim, b.id) > 0) : [];
  const crowd = sim ? Object.values(sim.s.run.quests).filter((q) => q.kind === 'public').length : 0;
  return (
    <g transform="translate(72 -60)" stroke={INK} stroke-width="1.1" stroke-linejoin="round">
      <path d="M-26 6c2-22 14-30 26-30s24 9 26 30z" fill="#8d877f" />
      <path d="M-9 6v-10a9 9 0 0 1 18 0V6z" fill="#231a30" />
      <circle cx="-3.5" cy="-4" r="1.5" fill="#ffd34d" stroke="none" />
      <circle cx="3.5" cy="-4" r="1.5" fill="#ffd34d" stroke="none" />
      {floors.map((b, i) => (
        <g key={b.id} transform={`translate(${-18 + i * 7.2} ${-22 - Math.sin((i / 5) * Math.PI) * 7})`}>
          <path d="M0 6v-10" fill="none" />
          <path d="M0-4h7l-7 4.500z" fill={b.color} />
        </g>
      ))}
      {moving &&
        Array.from({ length: Math.min(4, crowd * 2) }, (_, i) => (
          <circle key={i} r="2.8" fill="#f1c59e">
            <animateMotion dur="4s" begin={`${i * -1}s`} repeatCount="indefinite" {...{ path: 'M-56 60C-36 34-18 14 0 4' }} />
          </circle>
        ))}
      <rect x="-22" y="9" width="44" height="11" rx="5.5" fill="#1b2440" stroke="none" />
      <text y="17.4" text-anchor="middle" font-size="7" font-weight="800" fill="#fff" stroke="none">
        Dungeon
      </text>
    </g>
  );
}

/** A plot for something not built yet. */
function Plot({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="24" ry="8" fill="#c9a46a" stroke={INK} stroke-width="1" stroke-dasharray="3 2" />
      <path d="M-16 0v-7M16 0v-7M0-3v-7" stroke="#7a4b2a" stroke-width="2" />
      <g transform="translate(0 12)">
        <rect x="-22" y="-6" width="44" height="11" rx="5.5" fill="#1b2440" />
        <text y="2.4" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">
          {label}
        </text>
      </g>
    </g>
  );
}

interface Pop {
  id: number;
  text: string;
  x: number;
}

/** Coins drifting up from the roof when money comes in. */
function CoinPops() {
  const [pops, setPops] = useState<Pop[]>([]);
  useEffect(() => {
    let last = 0;
    let sum = 0;
    let id = 0;
    return game.onEvents((events) => {
      for (const e of events) if (e.t === 'paid') sum += e.n;
      const now = performance.now();
      if (sum <= 0 || now - last < 450) return;
      last = now;
      const pop = { id: id++, text: `+${num(sum)}`, x: ((id * 17) % 40) - 20 };
      sum = 0;
      setPops((list) => [...list.slice(-3), pop]);
      setTimeout(() => setPops((list) => list.filter((p) => p.id !== pop.id)), 1100);
    });
  }, []);
  return (
    <g class="pops" aria-hidden="true">
      {pops.map((p) => (
        <text key={p.id} class="pop" x={p.x} y="-58" text-anchor="middle">
          {p.text}
        </text>
      ))}
    </g>
  );
}

export function Home({ x, y }: { x: number; y: number }) {
  const sim = game.sim;
  const moving = !reducedMotion(game.settings);
  const total = sim ? BUSINESSES.reduce((n, b) => n + owned(sim, b.id), 0) : 30;
  const walkers = moving ? Math.min(7, 1 + Math.floor(Math.log2(1 + total))) : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-90 34C-50 26-14 24 0 6M92 30C54 30 12 26 0 6M0 6v0C18 40 40 52 62 66" fill="none" stroke="#e8cd92" stroke-width="7" stroke-linecap="round" />
      <Dungeon moving={moving} />
      <Guild />
      <Inn moving={moving} />
      <Town />
      {Array.from({ length: walkers }, (_, i) => (
        <Walker key={i} i={i} />
      ))}
      <CoinPops />
    </g>
  );
}
