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
import { House, INK, Shade } from './scenery';

/** How grand the building is, from the total number of things you own. */
const grandeur = (total: number): number => (total >= 150 ? 3 : total >= 60 ? 2 : total >= 15 ? 1 : 0);

const CREAM = '#fff6e3';
const CREAM_DARK = '#dfcaa8';
const RED = '#d8432b';
const RED_DARK = '#a5301d';
const YELLOW = '#f2b632';

/** A name plate, as printed on the board. */
const Plate = ({ x, y, w, text }: { x: number; y: number; w: number; text: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y="-6" width={w} height="11.5" fill={INK} />
    <text y="2.6" text-anchor="middle" font-size="8" font-weight="700" fill="#fffaf0">
      {text}
    </text>
  </g>
);

const Window = ({ x, y, lit }: { x: number; y: number; lit: boolean }) => <path d={`M${x} ${y + 7}v-7h6v7z`} fill={lit ? YELLOW : '#3f5f6b'} />;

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
    <g>
      <Shade w={size >= 2 ? 46 : 26} h={size >= 1 ? 52 : 38} />
      {size >= 3 && (
        <g>
          <path d="M-38-76v-14" stroke={INK} stroke-width="1.4" />
          <path d="M-38-90h15l-4 4.5 4 4.5h-15z" fill={RED} />
          <path d="M-48 0v-56h20V0z" fill={CREAM} />
          <path d="M-34 0v-56h6V0z" fill={CREAM_DARK} />
          <path d="M-51-55-38-78-25-55z" fill="#2a7f8c" />
          <path d="M-38-78-25-55h-9z" fill="#1a5963" />
          <Window x={-43.5} y={-48} lit />
          <Window x={-43.5} y={-33} lit />
          <Window x={-43.5} y={-18} lit />
        </g>
      )}
      {size >= 2 && (
        <g>
          <path d="M18 0v-26h30V0z" fill={CREAM} />
          <path d="M42 0v-26h6V0z" fill={CREAM_DARK} />
          <path d="M18-25v-13h22l12 13z" fill="#e39a2f" />
          <path d="M40-38 52-25H42z" fill="#b87320" />
          <Window x={26} y={-19} lit={lit(3)} />
          <Window x={35} y={-19} lit={lit(4)} />
        </g>
      )}
      <path d={`M10 ${top - 4}v-15h8v19z`} fill="#7a4a3a" />
      <path d={`M-23 0V${top}h46V0z`} fill={CREAM} />
      <path d={`M15 0V${top}h8V0z`} fill={CREAM_DARK} />
      {size >= 1 && <path d="M-23-22h46v3h-46z" fill={RED_DARK} />}
      <path d={`M-29 ${top + 2} -9 ${top - 22}h18L29 ${top + 2}z`} fill={RED} />
      <path d={`M9 ${top - 22} 29 ${top + 2}H15z`} fill={RED_DARK} />
      {size >= 1 && (
        <>
          <Window x={-18} y={-34} lit={lit(0)} />
          <Window x={-7} y={-34} lit={lit(1)} />
          <Window x={4} y={-34} lit={lit(2)} />
        </>
      )}
      <Window x={-18} y={-14} lit />
      <Window x={8} y={-14} lit />
      <path d="M-7 0v-9a5 5 0 0 1 10 0V0z" fill={INK} />
      <circle cx="1" cy="-5" r="0.9" fill={YELLOW} />
      {/* The sign with the mug on it. */}
      <g transform="translate(-33 -13)">
        <path d="M0 13v-18h9" fill="none" stroke={INK} stroke-width="1.6" />
        <path d="M2-4h12v11H2z" fill={YELLOW} />
        <path d="M5-1h4.5v5.5H5zM9.5.3h2.2v3H9.5z" fill={INK} />
      </g>
      {stage && (
        <g>
          {[-21, -12.5, -4, 4.5, 13].map((x, i) => (
            <path key={x} d={`M${x} -19h7l-3.5 6z`} fill={['#8f79c9', '#2a7f8c', YELLOW, RED, '#2f7d5b'][i]} />
          ))}
          <text x="34" y="-46" class={moving ? 'note' : ''} font-size="14" font-weight="700" fill={INK}>
            ♪
          </text>
        </g>
      )}
      {stew && moving && (
        <g fill="#fffaf0">
          {[0, 1, 2].map((i) => (
            <circle key={i} class="smoke" style={{ animationDelay: `${i * 0.9}s` }} cx="14" cy={top - 22} r="3.5" />
          ))}
        </g>
      )}
    </g>
  );
}

/** Whoever plays a traveller is a pawn, and walks up the road to the door. */
const Pawn = ({ color }: { color: string }) => (
  <>
    <Shade w={3} h={10} />
    <path d="M-3.8 0q.3-2 1.8-3L-1.3-8h2.6L2-3Q3.5-2 3.8 0z" fill={color} />
    <circle cy="-9.8" r="2.9" fill={color} />
    <path d="M0 0v-12.7a2.9 2.9 0 0 1 0 5.8h1.3L2-3Q3.5-2 3.8 0z" fill={INK} opacity="0.25" />
  </>
);

function Walker({ i }: { i: number }) {
  const colors = [RED, '#1f7179', '#8f79c9', '#fffaf0', YELLOW, '#22202b'];
  return (
    <g>
      <animateMotion dur={`${7 + (i % 3)}s`} begin={`${i * -1.7}s`} repeatCount="indefinite" {...{ path: i % 2 ? 'M-90 34C-50 26-14 24 0 6' : 'M92 30C54 30 12 26 0 6' }} />
      <Pawn color={colors[i % colors.length]!} />
    </g>
  );
}

/** A building in the town, bigger once there are plenty of its kind. */
function TownBuilding({ id, x, y, n }: { id: string; x: number; y: number; n: number }) {
  const s = n >= 50 ? 1.3 : n >= 10 ? 1.12 : 0.95;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shade w={11} h={18} />
      {id === 'market' && (
        <>
          <path d="M-10-4v-8h1.6v8zM8.4-4v-8H10v8z" fill={INK} />
          <path d="M-12 0v-6h24v6z" fill="#a5522f" />
          <path d="M-14-10-10-18h20l4 8z" fill="#fffaf0" />
          <path d="M-8.4-10-6-18h4l-.8 8zM2.8-10 2-18h4l2.4 8z" fill={RED} />
          <circle cx="-6" cy="-7" r="2" fill={RED} />
          <circle cx="-1" cy="-7" r="2" fill={YELLOW} />
          <circle cx="4" cy="-7" r="2" fill="#2f7d5b" />
        </>
      )}
      {id === 'smithy' && (
        <>
          <path d="M4-14v-10h5v12z" fill="#7a4a3a" />
          <path d="M-12 0v-12h24V0z" fill="#8d9aa3" />
          <path d="M7 0v-12h5V0z" fill="#6c7982" />
          <path d="M-14-11-6-20H6l8 9z" fill="#3a4552" />
          <path d="M-8 0v-6a3.5 3.5 0 0 1 7 0v6z" fill="#f08a3c" />
        </>
      )}
      {id === 'apothecary' && (
        <>
          <path d="M-9 0v-15H9V0z" fill={CREAM} />
          <path d="M4 0v-15h5V0z" fill={CREAM_DARK} />
          <path d="M-12-14-2-26l10 12z" fill="#2a7f8c" />
          <path d="M-2-26 12-14H4z" fill="#1a5963" />
          <path d="M-5 0v-6h5v6z" fill={INK} />
          <path d="M-3.8-13h2.6v-2h2v2h2v2h-2v2h-2v-2h-2.6z" fill="#2f7d5b" />
        </>
      )}
      {id === 'bank' && (
        <>
          <path d="M-13 0v-3h26v3z" fill={CREAM_DARK} />
          <path d="M-10-3v-10h20v10z" fill={INK} />
          <path d="M-10-3v-10h3v10zM-3.3-3v-10h2.6v10zM3-3v-10h2.6v10zM8-3v-10h2.6v10z" fill={CREAM} />
          <path d="M-14-12 0-22l14 10z" fill={YELLOW} />
          <path d="M0-22 14-12H4z" fill="#c98d1b" />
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
      <Plate x={92} y={68} w={30} text="Town" />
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
            <House roof="#8d8a86" />
          </g>
          <g transform="translate(9 0)" opacity="0.75">
            <House roof="#8d8a86" />
          </g>
        </>
      ) : (
        <g transform={`translate(0 6) scale(${size})`}>
          <Shade w={18} h={28} />
          <path d="M0-34v-13" stroke={INK} stroke-width="1.4" />
          <path d="M0-47h14l-4 4 4 4H0z" fill={YELLOW} />
          <path d="M-18 0v-19h36V0z" fill="#e3d9f2" />
          <path d="M11 0v-19h7V0z" fill="#b9a9d8" />
          <path d="M-22-18 0-35l11 17z" fill="#6a55a8" />
          <path d="M0-35 22-18H11z" fill="#4a3a7d" />
          <path d="M-5 0v-9a5 5 0 0 1 10 0v9z" fill={INK} />
          <path d="M-14-13h5v7h-5z" fill={YELLOW} />
        </g>
      )}
      <Plate x={0} y={14} w={32} text="Guild" />
    </g>
  );
}

/** The dungeon's mouth, in a rocky knoll behind the inn: a pennant for every floor that's open. */
function Dungeon({ moving }: { moving: boolean }) {
  const sim = game.sim;
  const floors = sim ? BUSINESSES.filter((b) => b.floor && owned(sim, b.id) > 0) : [];
  const crowd = sim ? Object.values(sim.s.run.quests).filter((q) => q.kind === 'public').length : 0;
  return (
    <g transform="translate(72 -60)">
      <g transform="translate(0 6)">
        <Shade w={26} h={24} />
      </g>
      <path d="M-28 6-20-13-8-25 9-24 21-12 28 6z" fill="#8b8078" />
      <path d="M9-24 21-12 28 6H15L12-10z" fill="#675d59" />
      <path d="M-20-13-8-25 9-24 12-10-5-14z" fill="#a89c92" />
      <path d="M-10 6V-4a10 10 0 0 1 20 0V6z" fill={INK} />
      <circle cx="-3.5" cy="-4" r="1.5" fill={YELLOW} />
      <circle cx="3.5" cy="-4" r="1.5" fill={YELLOW} />
      {floors.map((b, i) => (
        <g key={b.id} transform={`translate(${-18 + i * 7.2} ${-22 - Math.sin((i / 5) * Math.PI) * 7})`}>
          <path d="M0 6v-12" stroke={INK} stroke-width="1.2" />
          <path d="M0-6h7.5L0-1z" fill={b.color} />
        </g>
      ))}
      {moving &&
        Array.from({ length: Math.min(4, crowd * 2) }, (_, i) => (
          <g key={i}>
            <animateMotion dur="4s" begin={`${i * -1}s`} repeatCount="indefinite" {...{ path: 'M-56 60C-36 34-18 14 0 6' }} />
            <Pawn color={i % 2 ? YELLOW : '#fffaf0'} />
          </g>
        ))}
      <Plate x={0} y={15} w={44} text="Dungeon" />
    </g>
  );
}

/** A plot for something not built yet. */
function Plot({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-26 5-18-8h44L18 5z" fill={CREAM} opacity="0.55" />
      <path d="M-26 5-18-8h44L18 5z" fill="none" stroke={INK} stroke-width="1.4" stroke-dasharray="4 3" />
      <Plate x={0} y={14} w={label.length * 5 + 12} text={label} />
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
      <path d="M-90 34C-50 26-14 24 0 6M92 30C54 30 12 26 0 6M0 6v0C18 40 40 52 62 66" fill="none" stroke="#fff6e3" stroke-width="8" stroke-linecap="round" />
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
