/** Small shared pieces: money, goods, portraits, meters, steppers and prices. */
import type { ComponentChildren } from 'preact';
import { GOODS, type BuildingId, type Bundle, type GoodId } from '../data';
import { Badge, type BadgeName } from '../render/art/Badge';
import { Good } from '../render/art/goods';
import { portraitUrl } from '../render/art';
import type { PersonArt } from '../render/art/people';
import { still } from '../render/still';
import { DUST, clears, entries, lower, num, open, type Building, type Line, type Price, type Sim } from '../sim';
import { signed, whole } from './say';
import { Sum, Tip } from './Tip';

/** An amount of money, with its coin. */
export function Coin({ n, plus = false, exact = false }: { n: number; plus?: boolean; exact?: boolean }) {
  const show = exact ? num(Math.round(n * 100) / 100).replace('-', '−') : plus ? signed(n) : whole(n);
  return (
    <span class="money">
      <i class="coin" aria-hidden="true" />
      {show}
      <span class="sr"> marks</span>
    </span>
  );
}

/** What a workplace leaves you with each day once everybody’s been paid, and the sum behind it. Nothing for anything else. */
export function Clears({ sim, it, big = false }: { sim: Sim; it: Building | BuildingId; big?: boolean }) {
  const n = typeof it === 'string' || open(it) ? clears(sim, it) : null;
  if (n === null) return null;
  const word = Math.round(n) < 0 ? 'loses' : 'clears';
  const tip = () => {
    const lines: Line[] = [];
    clears(sim, it, lines);
    return (
      <Sum
        title={`What it ${word} in a day`}
        lines={lines}
        total={signed(n, (v) => Math.round(v * 10) / 10)}
        note="At your own market’s prices today, if nothing runs out or fills up. Sell a lot of anything and it’s worth less."
      />
    );
  };
  return big ? (
    <Tip class="stat" tip={tip}>
      <Badge name="coin" size={30} />
      <span>
        <b>{signed(n)}</b>
        <small>{word === 'loses' ? 'lost' : 'cleared'} a day</small>
      </span>
    </Tip>
  ) : (
    <Tip tip={tip}>
      {word} {whole(Math.abs(Math.round(n)))} a day
    </Tip>
  );
}

/** So much of a good, with its picture. The name is there for anybody who can't see it. */
export const Amount = still<{ good: GoodId; n: string; size?: number; short?: boolean }>(({ good, n, size = 20, short = false }) => (
  <span class={`amount ${short ? 'short' : ''}`} title={GOODS[good].name}>
    <Good id={good} size={size} />
    {n}
    <span class="sr">
      {' '}
      {lower(GOODS[good].name)}
      {short && ', not enough'}
    </span>
  </span>
));

export const Goods = ({ bundle, of = num, size }: { bundle: Bundle; of?: (n: number) => string; size?: number }) => (
  <span class="goods">
    {entries(bundle).map(([g, n]) => (
      <Amount key={g} good={g} n={of(n)} size={size} />
    ))}
  </span>
);

/** What something costs, with whatever you're short of marked. */
export function Cost({ sim, price: { marks, goods } }: { sim: Sim; price: Price }) {
  return (
    <span class="goods cost">
      {marks > 0 && (
        <span class={`amount ${sim.s.coin < marks ? 'short' : ''}`}>
          <i class="coin" aria-hidden="true" />
          {num(marks)}
          <span class="sr"> marks{sim.s.coin < marks && ', which you haven’t got'}</span>
        </span>
      )}
      {entries(goods).map(([g, n]) => (
        <Amount key={g} good={g} n={num(n)} short={sim.s.stock[g] + DUST < n} />
      ))}
    </span>
  );
}

/** The face and shoulders, out of a full-length portrait: 40 units square, from 12 across and 4 down. */
const [FX, FY, ACROSS] = [12, 4, 40];
export const Bust = still<{ art: PersonArt; size?: number; tint?: string }>(({ art, size = 46, tint }) => (
  <span class="bust" style={{ width: `${size}px`, height: `${size}px`, ...(tint ? { '--c': tint } : {}) }} aria-hidden="true">
    <img
      src={portraitUrl(art)}
      alt=""
      draggable={false}
      style={{ width: `${(64 / ACROSS) * 100}%`, left: `${(-FX / ACROSS) * 100}%`, top: `${(-FY / ACROSS) * 100}%` }}
    />
  </span>
));

export function Meter({ value, max = 100, label, tone = '' }: { value: number; max?: number; label: string; tone?: 'low' | '' }) {
  const share = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <span class={`meter ${tone}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-label={label}>
      <span class="meter-fill" style={{ width: `${(share * 100).toFixed(1)}%` }} />
    </span>
  );
}

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  show?: ComponentChildren;
  set: (n: number) => void;
}

/** Less, how much, more. */
export function Stepper({ label, value, min, max, step = 1, show, set }: StepperProps) {
  const to = (n: number): void => set(Math.round(Math.max(min, Math.min(max, n)) * 100) / 100);
  return (
    <span class="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => to(value - step)} disabled={value <= min + 1e-9} aria-label={`${label}: less`}>
        −
      </button>
      <output>{show ?? num(value)}</output>
      <button type="button" onClick={() => to(value + step)} disabled={value >= max - 1e-9} aria-label={`${label}: more`}>
        +
      </button>
    </span>
  );
}

/** One of a few. */
export function Seg<T extends string>({ label, options, value, set, small = false }: { label: string; options: readonly { id: T; name: string; dot?: boolean }[]; value: T; set: (id: T) => void; small?: boolean }) {
  return (
    <div class={`seg ${small ? 'seg-small' : ''}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" class={o.id === value ? 'on' : ''} aria-pressed={o.id === value} onClick={() => set(o.id)}>
          {o.name}
          {o.dot && <i class="dot" />}
        </button>
      ))}
    </div>
  );
}

/** A figure with a word under it, and where it came from. */
export function Stat({ badge, name, tip, children, tone = '' }: { badge?: BadgeName; name: string; tip: (() => ComponentChildren) | string; children: ComponentChildren; tone?: string }) {
  return (
    <Tip tip={tip} class={`stat ${tone}`}>
      {badge && <Badge name={badge} size={30} />}
      <span>
        <b>{children}</b>
        <small>{name}</small>
      </span>
    </Tip>
  );
}

/** A paper card with a coloured band across the top. */
export function Card({ title, badge, band, aside, children, class: name = '' }: { title: ComponentChildren; badge?: BadgeName; band?: string; aside?: ComponentChildren; children: ComponentChildren; class?: string }) {
  return (
    <section class={`card ${name}`} style={band ? { '--c': band } : undefined}>
      <header class="card-head">
        {badge && <Badge name={badge} size={26} />}
        <h3>{title}</h3>
        {aside && <span class="card-aside">{aside}</span>}
      </header>
      <div class="card-body">{children}</div>
    </section>
  );
}
