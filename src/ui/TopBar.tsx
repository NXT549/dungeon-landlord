/** The date, the clock, the money, and whether anybody is about to be hungry, cold or homeless. */
import { game, type Speed } from '../app/game';
import { reducedMotion } from '../app/settings';
import { setUi } from '../app/store';
import { B, FOODS, GOODS, SEASONS, SEASON_TEXT } from '../data';
import { Dial } from '../render/art/Dial';
import {
  HEADINGS, HEADING_IDS, arrivals, beds, dateOf, dayOf, foodDays, freeBeds, fuelDays, fuelNeed, grievance, hourOf, lower, mood, now, num, plural, profit,
  spirits, yearOf, type Line, type Sim,
} from '../sim';
import { Stat } from './bits';
import { setSpeed } from './control';
import { Icon } from './Icon';
import { clockText, signed, tenth, whole } from './say';
import { Sum, Tip } from './Tip';

const YEAR = B.DAYS * 4;

function When({ sim }: { sim: Sim }) {
  const { tick } = sim.s;
  const n = now(sim);
  const left = B.DAYS - dateOf(tick) + 1;
  return (
    <Tip
      class="when"
      tip={() => (
        <>
          <h4>
            {SEASONS[n]} {dateOf(tick)}, year {yearOf(tick)}
          </h4>
          <p>{SEASON_TEXT[n]}</p>
          <p>
            There’s light enough to work from {B.DAWN[n]}:00 to {B.DAWN[n] + B.DAYLIGHT[n]}:00. {SEASONS[(n + 1) % 4]} is {plural(left, 'day')} away.
          </p>
        </>
      )}
    >
      <Dial day={dayOf(tick) % YEAR} hour={reducedMotion(game.settings) ? undefined : hourOf(tick) + game.frac} />
      <span>
        <b>
          {SEASONS[n]} {dateOf(tick)}
        </b>
        <small>
          Year {yearOf(tick)}, {clockText(tick)}
        </small>
      </span>
    </Tip>
  );
}

const SPEEDS: { speed: Speed; name: string; text: string }[] = [
  { speed: 0, name: 'Pause', text: '' },
  { speed: 1, name: 'Normal speed', text: '1×' },
  { speed: 2, name: 'Double speed', text: '2×' },
  { speed: 3, name: 'Triple speed', text: '3×' },
];

const Speeds = () => (
  <div class="speeds" role="group" aria-label="Speed">
    {SPEEDS.map(({ speed, name, text }) => (
      <button
        key={speed}
        type="button"
        class={game.speed === speed ? 'on' : ''}
        aria-pressed={game.speed === speed}
        aria-label={name}
        title={speed === 0 ? 'Pause (Space)' : `${name} (${speed})`}
        disabled={game.sim?.s.over != null}
        onClick={() => setSpeed(speed)}
      >
        {text || <Icon name="pause" size={17} />}
      </button>
    ))}
  </div>
);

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

function Larder({ sim }: { sim: Sim }) {
  const { stock, settlers } = sim.s;
  const days = foodDays(sim);
  return (
    <Stat
      badge="food"
      name="days of food"
      tone={days < 5 ? 'low' : ''}
      tip={() => (
        <Sum
          title="Food in the stores"
          lines={[...FOODS.map((g): Line => ({ text: GOODS[g].name, add: stock[g] })), { text: 'Grain, as gruel', add: stock.grain / B.GRUEL }]}
          total={plural(Math.floor(FOODS.reduce((n, g) => n + stock[g], 0) + stock.grain / B.GRUEL), 'supper')}
          note={`${plural(settlers.length, 'settler')} eat one each, every evening. Lately you’ve made ${tenth(FOODS.reduce((n, g) => n + sim.s.pace[g].made, 0))} a day.`}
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
      tone={nights < 6 ? 'low' : ''}
      tip={() => {
        const tonight = sim.s.settlers.reduce((n, p) => n + fuelNeed(sim, p), 0);
        return (
          <>
            <h4>Firewood in the stores</h4>
            <p>
              {num(Math.floor(sim.s.stock.firewood))} in the stores, and tonight takes {tenth(tonight)}.
            </p>
            <p>
              A settler burns {B.FUEL[3]} a night in winter and {B.FUEL[1]} in summer. The figure looks ahead through the seasons, as far as 60 nights.
            </p>
          </>
        );
      }}
    >
      {nights === Infinity ? '–' : nights >= 60 ? '60+' : num(nights)}
    </Stat>
  );
}

function People({ sim }: { sim: Sim }) {
  const { length } = sim.s.settlers;
  return (
    <Stat
      badge="bed"
      name="settlers, beds"
      tone={length > beds(sim) ? 'low' : ''}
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
      <i>/{num(beds(sim))}</i>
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
      tone={m < 45 ? 'low' : ''}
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
      <Speeds />
      <Purse sim={sim} />
      <div class="stats">
        <Larder sim={sim} />
        <Woodpile sim={sim} />
        <People sim={sim} />
        <Spirits sim={sim} />
      </div>
      <div class="top-buttons">
        <button type="button" class="round help-btn" onClick={() => setUi({ modal: 'help' })} aria-label="How it works" title="How it works (?)">
          <Icon name="help" size={20} />
        </button>
        <button type="button" class="round" onClick={() => setUi({ modal: 'settings' })} aria-label="Settings and saving" title="Settings and saving">
          <Icon name="settings" size={20} />
        </button>
      </div>
    </header>
  );
}

