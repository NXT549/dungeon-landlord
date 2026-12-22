/** Pieces shared by the pages: their headings, the business cards' moving parts, and cards still in the box. */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { game } from '../../app/game';
import { setUi, ui, type Screen } from '../../app/store';
import { B } from '../../data';
import type { BusinessDef, LayerId, ManagerDef } from '../../data/types';
import { cycleSeconds, managed, milestoneAt, milestonesPassed, milestoneText } from '../../sim/business';
import type { Line } from '../../sim/types';
import type { WeaveName } from '../../render/art/weaves';
import { Badge, type BadgeName } from '../art/Badge';
import { Print } from '../art/Textures';
import { Bust, Gold, Houses, Meter, Picture } from '../bits';
import { BUY_MODES } from '../control';
import { num } from '../hooks';
import { Icon } from '../Icon';
import { Banner } from '../map/Banner';
import { homeNow } from '../map/Home';

/** What the coloured band of each district's deeds is printed with, and how large. */
const BANDS: Record<LayerId, [weave: WeaveName, scale: number]> = {
  inn: ['check', 2],
  town: ['bricks', 2],
  guild: ['mail', 3.8],
  dungeon: ['scales', 2.2],
};

/** How far a filling bar may be from the truth before anybody would notice. */
const DRIFT_MS = 60;

/** A page's picture, with its name on a plate. */
export function PageHead({ page, title, children }: { page: Screen; title: string; children: ComponentChildren }) {
  return (
    <header class="page-head">
      <Banner page={page} {...homeNow(game.sim)} />
      <div class="plate">
        <h2>{title}</h2>
        <small>{children}</small>
      </div>
    </header>
  );
}

export function BuyModes() {
  return (
    <div class="buying">
      <span>How many</span>
      <div class="buy-modes" role="group" aria-label="How many to buy">
        {BUY_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            class={ui.buy === m.id ? 'on' : ''}
            aria-pressed={ui.buy === m.id}
            onClick={() => setUi({ buy: m.id })}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The top of a deed: its name on a printed band, with the houses built so far. */
export function DeedBand({ b, have, seconds }: { b: BusinessDef; have: number; seconds: number }) {
  const [weave, scale] = BANDS[b.layer];
  return (
    <div class="biz-title">
      <Print weave={weave} scale={scale} />
      <h3>{b.name}</h3>
      <Houses n={milestonesPassed(have)} />
      <span class="biz-time" title="How long one cycle takes">
        <Icon name="clock" size={14} /> {seconds < 0.3 ? 'non-stop' : `${seconds < 10 ? Number(seconds.toFixed(1)) : Math.round(seconds)}s`}
      </span>
    </div>
  );
}

interface DeedPictureProps {
  b: BusinessDef;
  have: number;
  idle?: boolean;
  tap: () => void;
  label: string;
}

/** Tapping the picture is how the money gets made. */
export function DeedPicture({ b, have, idle = false, tap, label }: DeedPictureProps) {
  return (
    <button type="button" class={`biz-icon ${idle ? 'idle' : ''}`} onClick={tap} aria-label={label}>
      <Picture b={b} />
      <span class="biz-owned">{have}</span>
    </button>
  );
}

interface CycleProps {
  b: BusinessDef;
  tap: () => void;
  title: string;
  words: boolean;
  children: ComponentChildren;
}

/** The bar that fills, with whatever it's worth written on it, or a few words about why it's worth nothing. */
export function Cycle({ b, tap, title, words, children }: CycleProps) {
  return (
    <button type="button" class={`cycle ${words ? 'words' : ''}`} onClick={tap} tabIndex={-1} aria-hidden="true" title={title}>
      <CycleFill b={b} />
      <span class="cycle-text">{children}</span>
    </button>
  );
}

/** How far it is to the next house. */
export function NextMark({ have, what }: { have: number; what: string }) {
  const marks = milestonesPassed(have);
  const prev = marks === 0 ? 0 : milestoneAt(marks - 1);
  const next = milestoneAt(marks);
  return (
    <div class="biz-mark" title={`At ${next}: ${milestoneText(marks)}, and another house on the deed`}>
      <Meter value={have - prev} max={next - prev} label={`${what} ${have} of ${next} towards ${milestoneText(marks)}`} />
      <span>
        <Icon name="flag" size={12} /> {next}: <b>{milestoneText(marks)}</b>
      </span>
    </div>
  );
}

/**
 * The bar is an animation the browser runs by itself. Moving it from here, frame by frame, would have the browser
 * sort through every picture on the page each time. Whenever the card is drawn, the bar is put right if it's wrong.
 */
function CycleFill({ b }: { b: BusinessDef }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const run = useRef<Animation | null>(null);
  const sim = game.sim!;
  const ms = cycleSeconds(sim, b) * 1000;
  const ticks = sim.s.run.timers[b.id];
  // Too quick to watch: show it as a steady stream.
  const stream = managed(sim, b.id) && ms < 300;
  const at = stream || ticks === undefined ? null : ((ticks + game.frac) * 1000) / B.TPS;

  useLayoutEffect(() => {
    const old = run.current;
    if (at === null) {
      old?.cancel();
      run.current = null;
      return;
    }
    const drift = Math.abs(Number(old?.currentTime ?? 0) % ms - at);
    if (old && old.effect!.getTiming().duration === ms && Math.min(drift, ms - drift) < DRIFT_MS) return;
    old?.cancel();
    run.current = ref.current!.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: ms, iterations: Infinity });
    run.current.currentTime = at;
  });
  useEffect(() => () => run.current?.cancel(), []);
  return <span ref={ref} class={`cycle-fill ${stream ? 'stream' : ''}`} />;
}

/** Somebody already on the books. */
export function Hired({ who, children }: { who: ManagerDef; children: ComponentChildren }) {
  return (
    <div class="manager hired" title={who.blurb}>
      <Bust art={who.art} />
      <span>
        <b>{who.name}</b> {children}
        <small>{who.title}</small>
      </span>
      <span class="stamp" aria-hidden="true">
        Hired
      </span>
    </div>
  );
}

interface HireProps {
  who: ManagerDef;
  can: boolean;
  does: string;
  hire: () => void;
  wide?: boolean;
}

/** Somebody who could be. */
export function Hire({ who, can, does, hire, wide = false }: HireProps) {
  const looks = `manager hire ${wide ? 'steward' : ''} ${can ? 'can' : ''}`;
  return (
    <button type="button" class={looks} aria-disabled={!can} title={who.blurb} onClick={hire}>
      <Bust art={who.art} />
      <span>
        Hire <b>{who.name}</b>
        {!who.name.startsWith(who.title) && `, ${who.title}`}
        <small>{does}</small>
      </span>
      <span class="buy-cost">
        <Gold n={who.cost} />
      </span>
    </button>
  );
}

/** Where a payment comes from, for the tooltip. */
export function breakdown(lines: Line[]): string {
  return lines.map((l) => (l.op === '=' ? `${l.label} = ${num(l.value)}` : `${l.label}: ${l.op === 'x' ? '×' : '+'}${Number(l.value.toFixed(2))}`)).join('\n');
}

/** Something not open yet: something to aim at. It shows the business itself, or else a badge. */
export function Teaser({ name, note, need, b, badge }: { name: string; note: string; need?: number; b?: BusinessDef; badge?: BadgeName }) {
  const earned = game.sim!.s.run.earned;
  return (
    <article class="teaser">
      <span class="teaser-art" style={{ '--c': b?.color }}>
        {b ? <Picture b={b} /> : <Badge name={badge ?? 'key'} size={48} />}
        <Icon name="lock" size={20} />
      </span>
      <div>
        <h3>{name}</h3>
        <p>{note}</p>
        {need !== undefined && (
          <>
            <Meter value={earned} max={need} label={`Gold earned towards ${name}`} />
            <small>
              {num(Math.min(earned, need))} of {num(need)} earned
            </small>
          </>
        )}
      </div>
    </article>
  );
}

export const earnedToOpen = (b: BusinessDef | undefined): number | undefined => (b?.opens && 'earned' in b.opens ? b.opens.earned : undefined);
