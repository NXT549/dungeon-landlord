/** Small shared pieces: money, goods, portraits, meters, steppers, and the lines that pages are made of. */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { GOODS, type BuildingId, type Bundle, type GoodId, type Price } from '../data';
import { Badge, type BadgeName } from '../render/art/Badge';
import { Good } from '../render/art/goods';
import { usePortrait } from '../render/art';
import { CALLER_ART, STEWARD, settlerArt } from '../render/art/cast';
import type { Sitter } from '../render/art/people';
import { still } from '../render/still';
import { DUST, clears, entries, lower, num, open, type Building, type Caller, type Line, type Sim } from '../sim';
import { Icon } from './Icon';
import { signed, whole } from './say';
import { Sum, Tip } from './Tip';

type Draw = (() => ComponentChildren) | string;

// ---------------------------------------------------------------------------------------------
// Money and goods
// ---------------------------------------------------------------------------------------------

/** Marks, with a coin to say so. */
export const Marks = ({ children, short = false }: { children: ComponentChildren; short?: boolean }) => (
  <span class={`amount ${short ? 'short' : ''}`}>
    <i class="coin" aria-hidden="true" />
    {children}
    <span class="sr"> marks{short && ', which you haven’t got'}</span>
  </span>
);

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

/** What something costs, with whatever you're short of marked. In brief, that's the marks, and nothing else unless you're short of it. */
export const Cost = ({ sim, price: { marks, goods }, brief = false }: { sim: Sim; price: Price; brief?: boolean }) => (
  <span class="goods cost">
    {marks > 0 && <Marks short={sim.s.coin < marks}>{num(marks)}</Marks>}
    {entries(goods).map(([g, n]) => {
      const short = sim.s.stock[g] + DUST < n;
      return (short || !brief) && <Amount key={g} good={g} n={num(n)} short={short} />;
    })}
  </span>
);

/** What a workplace leaves you with each day once everybody’s been paid, and the sum behind it. Nothing for anything else. */
export function Clears({ sim, it }: { sim: Sim; it: Building | BuildingId }) {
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
  return (
    <Fact name={word === 'loses' ? 'Loses' : 'Clears'} tip={tip}>
      {whole(Math.abs(Math.round(n)))} a day
    </Fact>
  );
}

// ---------------------------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------------------------

/** The face and shoulders, out of a full-length portrait: 40 units square, from 12 across and 4 down. */
const [FX, FY, ACROSS] = [12, 4, 40];
export const Bust = still<{ art: Sitter; size?: number }>(({ art, size = 46 }) => {
  const url = usePortrait(art);
  return (
    <span class="bust" style={{ width: `${size}px`, height: `${size}px` }} aria-hidden="true">
      {url && <img src={url} alt="" draggable={false} style={{ width: `${(64 / ACROSS) * 100}%`, left: `${(-FX / ACROSS) * 100}%`, top: `${(-FY / ACROSS) * 100}%` }} />}
    </span>
  );
});

/** Whoever's at the door. If it's one of your own people, it's their own face, for as long as they live here. */
export function faceOf(sim: Sim, { id, who }: Pick<Caller, 'id' | 'who'>): Sitter {
  const own = who === undefined ? undefined : sim.s.settlers.find((p) => p.name === who);
  return CALLER_ART[id] ?? (own ? settlerArt(own.look) : STEWARD);
}

// ---------------------------------------------------------------------------------------------
// What pages are made of
// ---------------------------------------------------------------------------------------------

/** A part of a page, under its name. */
export const Part = ({ title, aside, children, class: name = '' }: { title: ComponentChildren; aside?: ComponentChildren; children: ComponentChildren; class?: string }) => (
  <section class={`part ${name}`}>
    <header class="part-head">
      <h3>{title}</h3>
      {aside && <span>{aside}</span>}
    </header>
    {children}
  </section>
);

interface FoldProps {
  open: boolean;
  flip: () => void;
  picture: ComponentChildren;
  name: ComponentChildren;
  /** A few words under the name. */
  under?: ComponentChildren;
  /** The one thing that matters, at the far end. If nothing does, there's an arrow to say that it opens. */
  end?: ComponentChildren;
  class?: string;
  /** Everything else, which waits until it's asked for. */
  children: ComponentChildren;
}

/** One line of a list, which opens. */
export const Fold = ({ open: on, flip, picture, name, under, end, class: kind = '', children }: FoldProps) => (
  <li class={`fold ${kind} ${on ? 'on' : ''}`}>
    <button type="button" class="row" aria-expanded={on} onClick={flip}>
      {picture}
      <span>
        <b>{name}</b>
        {under && <small>{under}</small>}
      </span>
      {end ?? <Icon name="go" size={14} />}
    </button>
    {on && <div class="more">{children}</div>}
  </li>
);

/** Something for whoever wants it, folded away. None of it's drawn until it's opened. `out` is for when it's wanted straight off. */
export function Away({ name, out = false, children }: { name: ComponentChildren; out?: boolean; children: () => ComponentChildren }) {
  const [open, setOpen] = useState(out);
  return (
    <details class="away" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{name}</summary>
      {open && children()}
    </details>
  );
}

/** One figure in a list of them: what it is, how much, and where that came from. */
export const Fact = ({ name, tip, long = false, children }: { name: ComponentChildren; tip?: Draw; long?: boolean; children: ComponentChildren }) => (
  <div class={`fact ${long ? 'long' : ''}`}>
    <dt>{name}</dt>
    <dd>{tip ? <Tip tip={tip}>{children}</Tip> : children}</dd>
  </div>
);

/** Something you decide: what it is, what it comes to, and the way to change it. */
export const Term = ({ name, note, tip, children }: { name: string; note: ComponentChildren; tip: Draw; children: ComponentChildren }) => (
  <li class="term">
    <Tip tip={tip}>
      <b>{name}</b>
      <small>{note}</small>
    </Tip>
    {children}
  </li>
);

/** A figure with a picture and a word beside it, for the bar along the top. */
export const Stat = ({ badge, name, tip, children, low }: { badge: BadgeName; name: string; tip: Draw; children: ComponentChildren; low: boolean }) => (
  <Tip tip={tip} class={`stat ${low ? 'low' : ''}`}>
    <Badge name={badge} size={26} />
    <span>
      <b>{children}</b>
      <small>{name}</small>
    </span>
  </Tip>
);

export function Meter({ value, max = 100, label, tone = '' }: { value: number; max?: number; label: string; tone?: 'low' | '' }) {
  const share = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <span class={`meter ${tone}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-label={label}>
      <span class="meter-fill" style={{ transform: `scaleX(${share.toFixed(3)})` }} />
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
// Things to press
// ---------------------------------------------------------------------------------------------

interface PressProps {
  /** Whether it can be done now. It can be pressed either way: that's how you find out why not. */
  can: boolean;
  go: () => void;
  /** What it costs, or brings in. */
  sum?: ComponentChildren;
  /** The one thing the screen is for. */
  main?: boolean;
  /** For something that stays down. */
  on?: boolean;
  /** A double click is only the once. For something dear that's still there to be pressed when it's been done. */
  once?: boolean;
  children: ComponentChildren;
}

/** What it does, and what it comes to. */
export const Press = ({ can, go, sum, main = false, on, once, children }: PressProps) => (
  <button type="button" class={`btn press ${!can ? 'btn-cannot' : main ? 'btn-main' : 'btn-plain'}`} aria-pressed={on} data-once={once || undefined} onClick={go}>
    <span>{children}</span>
    {sum}
  </button>
);

/** On or off, with a tick to say so. */
export const Tick = ({ on, set, children }: { on: boolean; set: (on: boolean) => void; children: ComponentChildren }) => (
  <button type="button" class={`tick ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set(!on)}>
    <Icon name={on ? 'check' : 'box'} size={16} />
    {children}
  </button>
);

/** How long a button's held down before it starts to repeat itself, and how often it does. */
const [HELD_MS, AGAIN_MS] = [400, 90];

/** A button that goes on doing it for as long as it's held down. */
function Nudge({ go, label, disabled, children }: { go: () => void; label: string; disabled: boolean; children: ComponentChildren }) {
  const latest = useRef({ go, disabled });
  latest.current = { go, disabled };
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const stop = (): void => clearTimeout(timer.current);
  const start = (e: PointerEvent): void => {
    stop();
    held.current = false;
    if (e.button !== 0) return;
    const again = (): void => {
      if (latest.current.disabled) return;
      held.current = true;
      latest.current.go();
      timer.current = setTimeout(again, AGAIN_MS);
    };
    timer.current = setTimeout(again, HELD_MS);
    addEventListener('pointerup', stop, { once: true });
    addEventListener('pointercancel', stop, { once: true });
  };
  useEffect(() => stop, []);
  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerLeave={stop}
      onClick={(e) => {
        // Letting go of it counts as a press, and it's had those.
        if (e.detail === 0 || !held.current) go();
      }}
      disabled={disabled}
      aria-label={label}
    >
      {children}
    </button>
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

/** Less, how much, more. Hold either end down for a lot less, or a lot more. */
export function Stepper({ label, value, min, max, step = 1, show, set }: StepperProps) {
  const to = (n: number): void => set(Math.round(Math.max(min, Math.min(max, n)) * 100) / 100);
  return (
    <span class="stepper" role="group" aria-label={label}>
      <Nudge go={() => to(value - step)} disabled={value <= min + 1e-9} label={`${label}: less`}>
        −
      </Nudge>
      <output>{show ?? num(value)}</output>
      <Nudge go={() => to(value + step)} disabled={value >= max - 1e-9} label={`${label}: more`}>
        +
      </Nudge>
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
