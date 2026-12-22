/** The picture at the head of each page of the books: that part of the business, as seen from the road. */
import type { ComponentChildren } from 'preact';
import type { Screen } from '../../app/store';
import { RIVALS } from '../../data';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop, strew } from '../art/strokes';
import { still } from '../still';
import type { HomeProps } from './Home';
import { BeerTable, Bandstand, Inn } from './Inn';
import { Piece } from './pieces';
import { Emblem, Seat } from './seats';
import { GuildHall, Mouth, Plot, Shop } from './Town';

const AUTUMN = '--l:#fbd97e;--m:#e9a93a;--d:#c27f17';
const SPRING = '--l:#c3d982;--m:#8fae4c;--d:#70903a';

const at = (x: number, y: number, k = 1): string => `translate(${x} ${y}) scale(${k})`;

/** Sunbeams, or whatever it is posters have. */
const RAYS = Array.from({ length: 22 }, (_, i) => {
  const end = (n: number): string => {
    const a = (n / 22) * Math.PI * 2;
    return `${Math.round(330 + Math.cos(a) * 420)} ${Math.round(84 + Math.sin(a) * 420)}`;
  };
  return `M330 84L${end(i)}L${end(i + 0.5)}z`;
}).join('');

const Cloud = ({ x, y, k = 1, c = C.paper }: { x: number; y: number; k?: number; c?: string }) => (
  <g transform={at(x, y, k)}>
    <path d={`${scallop(-9, 0, 8, 4, 7)}${scallop(1, -4, 10, 6.5, 8)}${scallop(12, 0, 8, 4, 7)}M-15 0h34v4.5h-34z`} fill={c} />
    <Line d="M-3-6q1.5-3 4.5-2.5M8-3q2-1.5 4 0M-12 1q1.5-1.5 3.5-.5" c={C.ink} w={0.6} o={0.25} />
  </g>
);

const Birds = ({ x, y, c = C.ink }: { x: number; y: number; c?: string }) => (
  <Line d={`M${x} ${y}q2.5-3 5 0 2.5-3 5 0M${x + 14} ${y + 6}q2-2.5 4 0 2-2.5 4 0M${x + 17} ${y - 5}q1.5-2 3 0 1.5-2 3 0`} c={c} w={1} />
);

const TUFTS = strew(480, 18, 70, 7, ['l.8-2 .8 2', 'l1-2.5 1 2.5', 'h.01', 'h.01']);

interface CountryProps {
  sky: string;
  ray: string;
  far: string;
  near: string;
  field: string;
  road?: string;
  children: ComponentChildren;
}

/** Sky, two ranges of hills, a field and the road along the front of it. */
const Country = ({ sky, ray, far, near, field, road = '#e8cf9f', children }: CountryProps) => (
  <>
    <path d="M0 0h480v112H0z" fill={sky} />
    <path d={RAYS} fill={ray} fill-opacity="0.4" />
    <path d="M0 66q45-26 95-12t90-10 85 6 80-14 75 12 55-6V112H0z" fill={far} />
    <path d="M0 66q45-26 95-12t90-10 85 6 80-14 75 12 55-6V112H0z" fill="url(#t-hatch)" fill-opacity="0.5" />
    <path d="M0 80q60-16 130-6t120-2 110-4 120 6V112H0z" fill={near} />
    <path d="M0 80q60-16 130-6t120-2 110-4 120 6V112H0z" fill="url(#t-dots)" />
    <path d="M0 88q120-6 240-1t240-2V112H0z" fill={field} />
    <g transform="translate(0 92)">
      <Line d={TUFTS} w={0.8} o={0.3} />
    </g>
    <path d="M0 105q120-5 240 0t240-1v8H0z" fill={road} />
    <Line d="M0 105q120-5 240 0t240-1" c={C.ink} w={0.8} o={0.25} />
    {children}
  </>
);

const Yard = (p: HomeProps) => (
  <Country sky={C.sky} ray={C.paper} far="#9dbd8d" near="#a9c96f" field="#bdd685">
    <circle cx="366" cy="22" r="11" fill={C.yellow} />
    <path d="M366 11a11 11 0 0 1 0 22q6-11 0-22z" fill={C.yellowDark} fill-opacity="0.6" />
    <Cloud x={296} y={26} />
    <Cloud x={462} y={18} k={0.7} />
    <Cloud x={80} y={22} k={0.8} />
    <Birds x={326} y={18} />
    <Piece id="hill" x={150} y={82} size={0.9} />
    <Piece id="mill" x={196} y={84} size={0.8} />
    <Piece id="poplar" x={246} y={88} size={1} />
    <Piece id="poplar" x={257} y={90} size={0.85} colors={SPRING} />
    <Piece id="oak" x={352} y={90} size={1.1} />
    <Piece id="fir" x={371} y={92} size={1} />
    <Piece id="oak" x={472} y={94} size={0.95} colors={AUTUMN} />
    <g transform={at(p.size >= 3 ? 430 : 422, 95, [1.12, 1.05, 1, 0.8, 0.74][p.size])}>
      <Inn size={p.size} lit={p.lit} barrels={p.barrels} stage={p.stage} stew={p.stew} />
    </g>
    {p.stage ? (
      <g transform={at(302, 100, 0.95)}>
        <Bandstand x={0} y={0} />
      </g>
    ) : (
      <Piece id="apple" x={302} y={96} size={1} />
    )}
    {p.barrels > 1 && <BeerTable x={346} y={103} guests={[C.lilac, C.yellow]} />}
    <Piece id="bush" x={324} y={104} size={0.8} />
    <Piece id="cow" x={271} y={105} size={1} flip />
  </Country>
);

const Square = ({ shops }: { shops: string }) => {
  const tiers = Object.fromEntries(shops.split(' ').map((s) => s.split(':')));
  return (
    <Country sky="#fbe3bb" ray={C.paper} far="#e8b98c" near="#d9c08f" field="#d8c7a6" road="#c9b48c">
      <Cloud x={206} y={20} k={0.9} />
      <Cloud x={440} y={16} k={0.8} />
      <Birds x={296} y={14} />
      {[[196, 0.85], [219, 0.95], [262, 1], [312, 0.9], [367, 1], [421, 0.95], [444, 1.05], [468, 0.9]].map(([x, k]) => (
        <Piece key={x} id="townhouse" x={x} y={88} size={k} />
      ))}
      <path d="M150 88h330v17q-120-3-330 0z" fill="#e3d3b2" />
      <path d="M150 88h330v17q-120-3-330 0z" fill="url(#t-stones)" />
      {(['market', 'smithy', 'apothecary', 'bank'] as const).map((id, i) => (
        <g key={id} transform={at(238 + i * 54 + (i === 3 ? 4 : 0), 99, 1)}>
          {id in tiers ? <Shop id={id} tier={Math.min(1, Number(tiers[id]))} /> : <Plot w={15} />}
        </g>
      ))}
      {[210, 454].map((x) => (
        <g key={x} transform={at(x, 103)}>
          <path d="M-.8 0v-27H.8V0zM-2.5 0v-2.5h5V0z" fill={C.ink} />
          <path d="M-3-27h6l-1 6h-4z" fill={C.yellowLight} />
          <path d="M-3.8-27 0-30.5l3.8 3.5z" fill={C.ink} />
        </g>
      ))}
      <Piece id="sign" x={474} y={106} size={0.9} />
    </Country>
  );
};

/** Bunting, so it looks like a recruitment drive. */
const Bunting = ({ x, y, w }: { x: number; y: number; w: number }) => {
  const n = Math.round(w / 9);
  const dip = (t: number): number => y + Math.sin(t * Math.PI) * 9;
  return (
    <>
      <Line d={`M${x} ${y}Q${x + w / 2} ${y + 18} ${x + w} ${y}`} c={C.ink} w={0.8} />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        return <path key={i} d={`M${x + t * w - 3} ${dip(t)}h6l-3 6.5z`} fill={[C.red, C.yellow, C.teal, C.paper][i % 4]} />;
      })}
    </>
  );
};

const Muster = ({ members, classes }: { members: number; classes: string }) => (
  <Country sky="#d5cdec" ray={C.paper} far="#a596cf" near="#a9b983" field="#bccb8c">
    <Piece id="range" x={262} y={84} size={0.9} />
    <Piece id="peak" x={344} y={84} size={0.95} />
    <Cloud x={262} y={18} k={0.8} />
    <Cloud x={386} y={20} k={0.7} />
    <Birds x={318} y={24} />
    {[288, 300, 364, 385, 472].map((x, i) => (
      <Piece key={x} id="pine" x={x} y={91 + (i % 2) * 2} size={0.85 + (i % 3) * 0.1} />
    ))}
    <Line d="M374 102V58M476 102V58" c={C.brown} w={1.7} />
    <g transform={at(425, 98, 1.08)}>
      <GuildHall members={members} classes={classes} />
    </g>
    <Bunting x={374} y={59} w={102} />
    <Piece id="tent" x={318} y={102} size={1} />
    <Piece id="tent" x={352} y={101} size={1.05} />
    <Piece id="stump" x={282} y={106} size={1} />
    <Piece id="rocks" x={240} y={106} size={0.8} />
  </Country>
);

/** A tree that has seen the dungeon. */
const Snag = ({ x, y, k = 1, flip = false }: { x: number; y: number; k?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
    <path d="M-3 0q2-10 .5-20L-8-31l1.2-.8 6 7.8L-2-37h1.7L2-24l7-10 1.2.8L4-20Q2.5-9 4.5 0z" fill={C.ink} />
    <Line d="M-5-26.5l-4.5.5M-1.3-31l3-4.5M6.8-29.5l4.5 0M3-15l5-4" c={C.ink} w={1} />
  </g>
);

const Knoll = ({ floors }: { floors: string }) => (
  <Country sky="#39487c" ray="#5a69a6" far="#2b3966" near="#3d5a63" field="#54745f" road="#8a8a72">
    <circle cx="388" cy="22" r="13" fill={C.yellowLight} />
    <path d="M388 9a13 13 0 0 1 0 26q8-13 0-26z" fill={C.yellowDark} fill-opacity="0.45" />
    <path d="M383 17h.01M391 25h.01M385 28h.01" stroke={C.yellowDark} stroke-width="3" stroke-linecap="round" stroke-opacity="0.5" />
    <path d={flecks(250, 26, 220, 24, 60, 'h.01')} stroke={C.paper} stroke-width="1.1" stroke-linecap="round" />
    <Cloud x={262} y={24} k={0.8} c="#8d98c9" />
    <Cloud x={352} y={38} k={0.7} c="#8d98c9" />
    <Snag x={262} y={94} />
    <Snag x={238} y={90} k={0.7} flip />
    <Snag x={372} y={95} k={1.1} flip />
    <Piece id="fir" x={330} y={92} size={1.1} />
    <Piece id="fir" x={345} y={95} size={0.9} />
    <g transform={at(436, 98, 1.18)}>
      <Mouth floors={floors} />
    </g>
    {([[290, 101], [304, 104], [353, 104], [388, 103]] as const).map(([x, y], i) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${i % 2 ? 7 : -6})`}>
        <path d="M-4.5 0v-8a4.5 4.5 0 0 1 9 0v8z" fill={C.stoneLight} />
        <path d="M1.5 0v-12a4.5 4.5 0 0 1 3 4v8z" fill={C.stoneDark} />
        <Line d="M-2.5-7.5h4M-2.5-5h4" c={C.stoneDeep} w={0.8} />
      </g>
    ))}
    {([[318, 20, 1], [296, 38, 0.7], [450, 14, 0.8]] as const).map(([x, y, k]) => (
      <path key={x} transform={at(x, y, k)} d="M0 3q-3-4-6-2-1-3-7-3 3 2 3 5 3-1 4 2 2-1.5 3 1h6q1-2.5 3-1 1-3 4-2 0-3 3-5-6 0-7 3-3-2-6 2z" fill={C.ink} />
    ))}
    <Piece id="toadstools" x={326} y={105} size={0.9} />
  </Country>
);

/** The neighbours, all in one place for once. */
const Street = () => (
  <Country sky="#f7c79a" ray="#fbe3bb" far="#d98d6a" near="#b8a866" field="#c6c27a">
    <circle cx="330" cy="62" r="20" fill={C.yellowLight} />
    <Cloud x={214} y={18} k={0.8} c="#fff0d6" />
    <Cloud x={446} y={22} k={0.9} c="#fff0d6" />
    <Birds x={354} y={16} />
    {RIVALS.filter((r) => r.id !== 'you').map((r, i) => (
      <g key={r.id} transform={at(214 + i * 58, 96 + (i % 2) * 3, 0.95)}>
        <Seat owner={r.id} color={r.color} />
      </g>
    ))}
    {[186, 243, 300, 357, 416, 474].map((x, i) => (
      <Piece key={x} id={i % 2 ? 'poplar' : 'oak'} x={x} y={92} size={0.7} colors={i % 3 ? AUTUMN : SPRING} />
    ))}
  </Country>
);

/** What the staff get up to while you're out. Mostly this. */
const Night = (p: HomeProps) => (
  <Country sky="#2f3f73" ray="#4a5a94" far="#243158" near="#2f5157" field="#3b6257" road="#7d7c6c">
    <circle cx="96" cy="28" r="15" fill={C.yellowLight} />
    <circle cx="103" cy="24" r="13" fill="#2f3f73" />
    <path d={flecks(240, 26, 236, 26, 80, 'h.01')} stroke={C.paper} stroke-width="1.2" stroke-linecap="round" />
    <Cloud x={150} y={36} k={0.9} c="#8d98c9" />
    <Cloud x={372} y={24} k={0.9} c="#8d98c9" />
    <Piece id="hill" x={404} y={86} size={0.9} />
    <Piece id="mill" x={436} y={86} size={0.9} />
    <Snag x={52} y={95} k={1.1} />
    {([[84, 'fir', 1], [104, 'fir', 0.85], [146, 'oak', 1.1], [300, 'poplar', 1.1], [314, 'poplar', 0.9], [340, 'apple', 1], [462, 'fir', 1]] as const).map(([x, id, k]) => (
      <Piece key={x} id={id} x={x} y={95} size={k} />
    ))}
    <g transform={at(p.size >= 3 ? 236 : 222, 97, [1.2, 1.12, 1.05, 0.8, 0.76][p.size])}>
      <Inn size={p.size} lit={8} barrels={p.barrels} stage={false} stew={p.stew} />
    </g>
    <text x="292" y="38" font-size="16" font-weight="800" fill={C.paper}>
      z
    </text>
    <text x="304" y="28" font-size="22" font-weight="800" fill={C.paper}>
      Z
    </text>
    {/* The night watchman, watching. */}
    <g transform="translate(366 104)">
      <circle cx="7" cy="-11" r="13" fill={C.yellow} fill-opacity="0.25" />
      <path d="M-5 0q-.5-10 2.5-13h5Q5.5-10 5 0z" fill={C.brown} />
      <circle cy="-16" r="3.8" fill="#e9b892" />
      <path d="M-6-17.5h12l-2.5-1.5-.5-4h-6l-.5 4z" fill={C.ink} />
      <Line d="M3-10.5h4v3" c={C.brownDark} w={1.5} />
      <path d="M5-8h4.5v6H5z" fill={C.yellowLight} />
      <path d="M4.5-9h5.5v1.5H4.5zM4.5-2.5h5.5v1.2H4.5z" fill={C.ink} />
    </g>
  </Country>
);

const Column = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-9 0H9v92H-9z" fill={C.stoneLight} />
    <path d="M3 0h6v92H3z" fill={C.stone} />
    <Line d="M-5 12v72M-1 12v72" c={C.stone} w={0.9} />
    <path d="M-13 0h26v5l-4 5H-9l-4-5zM-12 84h24v8h-24z" fill={C.paper} />
    <path d="M5 0h8v5l-4 5H5zM5 84h7v8H5z" fill={C.creamDark} />
  </g>
);

/** The throne room, or the dining room with the table moved. */
const Throne = () => (
  <>
    <path d="M0 0h480v112H0z" fill={C.lilacDark} />
    <path d="M0 0h480v112H0z" fill="url(#t-check)" />
    <path d={RAYS} transform="translate(-90 -10)" fill={C.lilac} fill-opacity="0.35" />
    {[122, 358].map((x) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path d="M-17 74V34a17 19 0 0 1 34 0v40z" fill={C.yellowDark} />
        <path d="M-14 72V34a14 16 0 0 1 28 0v38z" fill={C.teal} />
        <path d="M-14 34a14 16 0 0 1 14-16v18zM14 34A14 16 0 0 0 0 18v18zM-14 56 0 46v26h-14z" fill={C.red} />
        <path d="M-14 36 0 36-14 54zM14 36 0 36 14 54z" fill={C.yellow} />
        <path d="M14 56 0 46v26h14z" fill={C.green} />
        <Line d="M0 18v54M-14 36H14M-14 55 0 45.5 14 55M-14 36 14 55M14 36-14 55" c={C.yellowDark} w={1} />
      </g>
    ))}
    {[66, 178, 302, 414].map((x) => (
      <Column key={x} x={x} />
    ))}
    <path d="M0 90h480v22H0z" fill={C.cream} />
    {Array.from({ length: 13 }, (_, i) => (
      <path key={i} d={`M${i * 40 - 8} 90h20l${(i - 6) * 1.5 - 4} 11h-22zM${i * 40 + 8 + (i - 6) * 1.5} 101h21l${(i - 6) * 2 - 3} 11h-23z`} fill={C.ink} fill-opacity="0.85" />
    ))}
    {/* The carpet, the steps, and the only chair that doesn't wobble. */}
    <path d="M214 92h52l18 20h-88z" fill={C.red} />
    <path d="M257 92h9l18 20h-12z" fill={C.redDark} />
    <Line d="M218 92l-16 20M262 92l16 20" c={C.yellow} w={1.7} />
    <path d="M196 94v-6h88v6zM204 88v-6h72v6z" fill={C.stoneLight} />
    <path d="M268 94v-6h16v6zM262 88v-6h14v6z" fill={C.stoneDark} />
    <path d="M216 82V26q24-18 48 0v56z" fill={C.yellow} />
    <path d="M254 82V19.5q5 2 10 6.5v56z" fill={C.yellowDark} />
    <path d="M222 74V31q18-13 36 0v43z" fill={C.red} />
    <path d="M250 74V25.5q4 2 8 5.5v43z" fill={C.redDark} />
    <path d="M231 36h.01M240 32h.01M249 36h.01M235.5 44h.01M244.5 44h.01M231 52h.01M240 52h.01M249 52h.01" stroke={C.yellow} stroke-width="2.2" stroke-linecap="round" />
    <path d="M210 56h12v26h-12zM258 56h12v26h-12z" fill={C.yellow} />
    <path d="M266 56h4v26h-4z" fill={C.yellowDark} />
    <path d="M208 53h16v5h-16zM256 53h16v5h-16z" fill={C.woodDark} />
    <circle cx="216" cy="21" r="4.5" fill={C.teal} />
    <circle cx="264" cy="21" r="4.5" fill={C.teal} />
    <path d="M222 66h36v10h-36z" fill={C.pink} />
    <g transform="translate(240 66)">
      <path d="M-13 0-15.5-14l7.5 5L0-19 8-9l7.5-5L13 0z" fill={C.yellowLight} />
      <path d="M0-19 8-9l7.5-5L13 0H3q4-9-3-19z" fill={C.yellowDark} />
      <path d="M-13.3-3.5h26.6L13 1.5h-26z" fill={C.tealDark} />
      <path d="M-7-1h.01M0-1h.01M7-1h.01M-15.5-15h.01M0-20h.01M15.5-15h.01" stroke={C.paper} stroke-width="3" stroke-linecap="round" />
    </g>
    {/* Your colours, and what's left of the takings. */}
    {[150, 330].map((x) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path d="M-11 0h22v50L0 42l-11 8z" fill={C.red} />
        <path d="M3 0h8v50l-8-5.7z" fill={C.redDark} />
        <Line d="M-9 0v46.5L0 40l9 6.5V0" c={C.yellow} w={1.2} />
        <g transform="translate(0 22) scale(1.7)" style={{ color: C.cream }}>
          <Emblem id="you" />
        </g>
      </g>
    ))}
    {[[30, 104, 1], [448, 106, 1]].map(([x, y, k]) => (
      <g key={x} transform={at(x!, y!, k)}>
        <path d="M-16 0v-13h32V0z" fill={C.wood} />
        <path d="M9 0v-13h7V0z" fill={C.woodDark} />
        <path d={scallop(0, -15, 13, 4.5, 11)} fill={C.yellow} />
        <path d="M-17-13q0-3 2-3h30q2 0 2 3z" fill={C.yellowDark} />
        <path d="M-16-19q2-9 16-9t16 9l-2 1.5h-28z" fill={C.brown} />
        <Line d="M-9 0v-13M9 0v-13M-9-19q1-6 3-8M9-19q-1-6-3-8" c={C.yellow} w={1.6} />
        <path d="M-2.5-13h5v5h-5z" fill={C.yellow} />
      </g>
    ))}
  </>
);

type View = Screen | 'night' | 'throne';

const VIEWS: Record<View, (p: HomeProps) => ComponentChildren> = {
  inn: Yard,
  town: Square,
  guild: Muster,
  dungeon: Knoll,
  rivals: Street,
  night: Night,
  throne: Throne,
};

/**
 * Wider than it needs to be: a narrow screen loses some of either end, or for a page, of the end its name covers.
 * That name can take three quarters of a small phone, so whatever a page is about stands at the far right.
 */
export const Banner = still<HomeProps & { page: View }>((p) => {
  const Picture = VIEWS[p.page];
  const keep = p.page === 'night' || p.page === 'throne' ? 'xMid' : 'xMax';
  return (
    <svg class="banner" viewBox="0 0 480 112" preserveAspectRatio={`${keep}YMax slice`} aria-hidden="true">
      <Picture {...p} />
    </svg>
  );
});
