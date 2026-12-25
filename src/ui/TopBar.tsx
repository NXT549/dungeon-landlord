/** The date, the clock, the money, and whether anybody is about to be hungry, cold or homeless. */
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { setUi, ui } from '../app/store';
import { B, EVENTS, FOODS, GOODS, SEASONS, SEASON_TEXT, TOWNS } from '../data';
import { Dial } from '../render/art/Dial';
import { SKIES, skyOf } from '../render/weather';
import {
  HEADINGS, HEADING_IDS, YEAR, arrivals, beds, dateOf, dayOf, doingOf, foodDays, freeBeds, fuelDays, grievance, hearths, hourOf, inDays, lower, mood, now, num, plural,
  portion, profit, sentence, spirits, yearOf, type Line, type Sim,
} from '../sim';
import { Stat } from './bits';
import { shift, togglePause } from './control';
import { Icon } from './Icon';
import { clockText, dateText, forMore, signed, tenth, whole } from './say';
import { Sum, Tip } from './Tip';

/** Everything that's going on, how much longer for, and what it's doing. */
const Going = ({ sim }: { sim: Sim }) => (
  <>
    {sim.s.events.map((h) => (
      <p key={h.id}>
        <b>{EVENTS[h.id].name}</b>
        {h.town && ` at ${TOWNS[h.town].name}`}, {forMore(sim, h)}. {sentence(doingOf(h))}
      </p>
    ))}
    {sim.s.coming?.told && (
      <p>
        <b>{EVENTS[sim.s.coming.id].name}</b>, by the look of it, in {inDays(sim, sim.s.coming.at)}.
      </p>
    )}
  </>
);

function When({ sim }: { sim: Sim }) {
  const { tick, events } = sim.s;
  // Whatever the whole kingdom's talking about is more use than the year.
  const big = events.filter((h) => EVENTS[h.id].weight > 0).at(-1);
  const n = now(sim);
  const left = B.DAYS - dateOf(tick) + 1;
  return (
    <Tip
      class="when"
      tip={() => (
        <>
          <h4>
            {dateText(tick)}, {clockText(tick)}
          </h4>
          <p>{SEASON_TEXT[n]}</p>
          <p>{SKIES[skyOf(sim)]}</p>
          <p>
            There’s light enough to work from {B.DAWN[n]}:00 to {B.DAWN[n] + B.DAYLIGHT[n]}:00. {SEASONS[(n + 1) % 4]} is {plural(left, 'day')} away.
          </p>
          <Going sim={sim} />
        </>
      )}
    >
      <Dial day={dayOf(tick) % YEAR} hour={reducedMotion(game.settings) ? undefined : hourOf(tick) + game.frac} pace={game.pace} />
      <span>
        <b>
          {SEASONS[n]} {dateOf(tick)}
        </b>
        <small>{game.speed === 0 && !sim.s.over ? 'Paused' : big ? EVENTS[big.id].name : `Year ${yearOf(tick)}`}</small>
      </span>
    </Tip>
  );
}

const GEARS = { 1: 'normal', 2: 'double', 3: 'triple' } as const;

/** Stop and go, and how fast. */
function Clock() {
  const { gear } = game;
  const still = game.speed === 0;
  const over = game.sim?.s.over != null;
  return (
    <div class="clock" role="group" aria-label="Clock">
      <button type="button" class={still ? 'play' : ''} disabled={over} aria-label={still ? 'Start the clock' : 'Pause'} title={still ? 'Start the clock (Space)' : 'Pause (Space)'} onClick={togglePause}>
        <Icon name={still ? 'play' : 'pause'} size={20} />
      </button>
      <button type="button" disabled={over} aria-label={`Speed: ${GEARS[gear]}`} title="How fast (1, 2 or 3)" onClick={shift}>
        {gear}×
      </button>
    </div>
  );
}

/** How long it takes to go. The bar's drawn again three times a second, so it's a little more than one of those. */
const AWAY_MS = 380;

/** Whatever's just come in or gone out all at once, and what for. It goes wherever there's room in the bar, so there's nothing for it to cover. */
const Rung = () => {
  const now = performance.now();
  return (
    <span class="rung" aria-hidden="true">
      {ui.rung
        .filter((r) => r.until > now)
        .map((r) => (
          <span key={r.id} class={r.until - now < AWAY_MS ? 'going' : undefined}>
            <b>{signed(r.n)}</b> <small>{HEADINGS[r.on].name}</small>
          </span>
        ))}
    </span>
  );
};

function Purse({ sim }: { sim: Sim }) {
  const book = sim.s.ledger.yesterday;
  const made = profit(book);
  const coin = whole(sim.s.coin);
  return (
    <Tip
      class={`purse ${sim.s.coin < 0 ? 'purse-empty' : ''}`}
      tip={() => {
        const lines = HEADING_IDS.flatMap((h): Line[] => (HEADINGS[h].kind !== 'invest' && Math.abs(book[h] ?? 0) >= 0.05 ? [{ text: HEADINGS[h].name, add: book[h]! }] : []));
        return (
          <Sum
            title="Yesterday"
            lines={lines}
            total={lines.length ? signed(made, (n) => Math.round(n * 10) / 10) : undefined}
            note={lines.length ? 'What you spent on building, land and loans isn’t in this. The Accounts page has everything.' : 'Nothing has come in or gone out yet.'}
          />
        );
      }}
    >
      <i class="coin" aria-hidden="true" />
      <span class="purse-coin" data-testid="coin" style={{ '--n': coin.length }}>
        {coin}
      </span>
      <span class="sr"> marks,</span>
      <span class="purse-rate">
        {signed(made)}
        <small> yesterday</small>
      </span>
    </Tip>
  );
}

/** Whether there's anything being said about it, so that the bar and the message never disagree. */
const amiss = (sim: Sim, id: string): boolean => game.alerts(sim).some((a) => a.id === id);

function Larder({ sim }: { sim: Sim }) {
  const { stock, settlers } = sim.s;
  const days = foodDays(sim);
  return (
    <Stat
      badge="food"
      name="days of food"
      low={amiss(sim, 'food')}
      tip={() => (
        <Sum
          title="Food in the stores"
          lines={[...FOODS.map((g): Line => ({ text: GOODS[g].name, add: stock[g] })), { text: 'Grain, as gruel', add: stock.grain / B.GRUEL }]}
          total={plural(Math.floor(FOODS.reduce((n, g) => n + stock[g], 0) + stock.grain / B.GRUEL), 'supper')}
          note={`${plural(settlers.length, 'settler')} get through ${tenth(settlers.length * portion(sim))} a night. Lately you’ve made ${tenth(FOODS.reduce((n, g) => n + sim.s.pace[g].made, 0))} a day.`}
        />
      )}
    >
      {days === Infinity ? '–' : num(Math.floor(days))}
    </Stat>
  );
}

function Woodpile({ sim }: { sim: Sim }) {
  const nights = fuelDays(sim);
  return (
    <Stat
      badge="fuel"
      name="nights of fuel"
      low={amiss(sim, 'fuel')}
      tip={() => (
        <>
          <h4>Firewood in the stores</h4>
          <p>
            {num(Math.floor(sim.s.stock.firewood))} in the stores, and tonight takes {tenth(hearths(sim) * B.FUEL[now(sim)])}. Lately you’ve cut {tenth(sim.s.pace.firewood.made)} a day.
          </p>
          <p>
            A settler burns {B.FUEL[3]} a night in winter and {B.FUEL[1]} in summer. The figure looks ahead through the seasons, as far as 60 nights.
          </p>
        </>
      )}
    >
      {nights === Infinity ? '–' : nights >= 60 ? '60+' : num(nights)}
    </Stat>
  );
}

function People({ sim }: { sim: Sim }) {
  const { length } = sim.s.settlers;
  return (
    <Stat
      badge="people"
      name="settlers"
      low={length > beds(sim)}
      tip={() => {
        const lines: Line[] = [];
        const n = arrivals(sim, lines);
        return (
          <Sum
            title={`${plural(length, 'settler')}, ${plural(beds(sim), 'bed')}`}
            lines={lines}
            places={2}
            total={`${Math.round(n * 100) / 100} a day`}
            note={freeBeds(sim) === 0 ? 'Nobody new comes without a bed to come to.' : 'How many new settlers turn up at the gate, and why.'}
          />
        );
      }}
    >
      {num(length)}
    </Stat>
  );
}

/** What people are unhappiest about, most often said first. */
export function complaints(sim: Sim): [why: string, n: number][] {
  const by = new Map<string, number>();
  for (const p of sim.s.settlers) if (p.mood < 60) by.set(grievance(sim, p), (by.get(grievance(sim, p)) ?? 0) + 1);
  return [...by].sort((a, b) => b[1] - a[1]);
}

function Spirits({ sim }: { sim: Sim }) {
  const m = mood(sim);
  return (
    <Stat
      badge="mood"
      name={lower(spirits(m))}
      low={m < 45}
      tip={() => {
        const list = complaints(sim);
        return (
          <>
            <h4>
              Mood: {Math.round(m)} out of 100. {spirits(m)}.
            </h4>
            <p>The average of everybody’s. Happier people work faster and bring their friends. Below {B.LEAVE_MOOD}, they pack.</p>
            {list.length > 0 && <p>Complaints: {list.slice(0, 3).map(([why, n]) => `${why} (${n})`).join(', ')}.</p>}
          </>
        );
      }}
    >
      {num(Math.round(m))}
    </Stat>
  );
}

export function TopBar() {
  const sim = game.sim!;
  return (
    <header class="topbar">
      <When sim={sim} />
      <Clock />
      <Rung />
      <Purse sim={sim} />
      <div class="stats">
        <Larder sim={sim} />
        <Woodpile sim={sim} />
        <People sim={sim} />
        <Spirits sim={sim} />
      </div>
      <button type="button" class="quiet" onClick={() => setUi({ modal: 'settings' })} aria-label="Settings and help" title="Settings, saving and help">
        <Icon name="settings" size={24} />
      </button>
    </header>
  );
}
