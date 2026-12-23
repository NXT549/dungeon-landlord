/** Who lives here, what they're paid, where they work and how they're taking it. */
import { setUi, ui } from '../../app/store';
import { B, BUILDINGS } from '../../data';
import { settlerArt } from '../../render/art/cast';
import {
  arrivals, beds, grievance, idle, lower, mood, num, places, plural, shopPrice, spirits, vacancies, wanted,
  type Building, type Line, type Policy, type Provisions, type Settler, type Sim,
} from '../../sim';
import { Bust, Card, Clears, Meter, Seg, Stat, Stepper } from '../bits';
import { act, pick } from '../control';
import { Icon } from '../Icon';
import { status, tenth } from '../say';
import { Sum, Tip } from '../Tip';
import { complaints } from '../TopBar';
import { Plot, bandOf } from './Build';

const set = (policy: Partial<Policy>): void => void act({ t: 'policy', set: policy });

const PROVISIONS: { id: Provisions; name: string }[] = [
  { id: 'full', name: 'Full price' },
  { id: 'half', name: 'Half price' },
  { id: 'free', name: 'Free' },
];

/** What you pay them and what they pay you. */
function Terms({ sim }: { sim: Sim }) {
  const { wage, rent, provisions } = sim.s.policy;
  const { length } = sim.s.settlers;
  const working = sim.s.settlers.filter((p) => p.job !== null || p.site !== null).length;
  const { MOOD } = B;
  const feel = (n: number): string => (n === 0 ? 'doesn’t change anybody’s mood' : `${n > 0 ? 'adds' : 'takes'} ${tenth(Math.abs(n))} ${n > 0 ? 'to' : 'off'} everybody’s mood`);
  const paid = Math.max(-MOOD.wageMax, Math.min(MOOD.wageMax, MOOD.wage * (wage - B.WAGE.start)));
  return (
    <Card title="Terms" badge="coin">
      <div class="terms">
        <Tip tip={`For everybody who works that day. ${tenth(wage)} a day ${feel(paid)}, and better wages bring more settlers.`}>Wages</Tip>
        <Stepper label="Wages" value={wage} min={B.WAGE.min} max={B.WAGE.max} step={B.WAGE.step} show={`${tenth(wage)} a day`} set={(n) => set({ wage: n })} />
        <small>{num(Math.round(wage * working))} a day in all</small>
        <Tip tip={`From everybody with a home, every evening. ${tenth(rent)} a day ${feel(-MOOD.rent * (rent - B.RENT.start))}.`}>Rent</Tip>
        <Stepper label="Rent" value={rent} min={B.RENT.min} max={B.RENT.max} step={B.RENT.step} show={`${tenth(rent)} a day`} set={(n) => set({ rent: n })} />
        <small>{num(Math.round(rent * length))} a day in all</small>
        <Tip
          tip={() => (
            <>
              <p>What your store charges settlers for food and firewood. They pay the market price unless you say otherwise.</p>
              <p>
                Half price adds {MOOD.provisions.half} to everybody’s mood, and free adds {MOOD.provisions.free}. Bread is {tenth(shopPrice(sim, 'bread'))} today.
              </p>
            </>
          )}
        >
          Food and fuel
        </Tip>
        <Seg label="Food and fuel" small options={PROVISIONS} value={provisions} set={(id) => set({ provisions: id })} />
      </div>
    </Card>
  );
}

/** One workplace: how it's doing, and how many people you'd like in it. */
function Workplace({ sim, b }: { sim: Sim; b: Building }) {
  const d = BUILDINGS[b.what];
  const { text, ok } = status(sim, b);
  const max = places(b);
  return (
    <li class="work">
      <button type="button" class="work-open" onClick={() => pick({ k: 'building', id: b.id })} aria-label={`${d.name}: open its file`}>
        <Plot what={b.what} on={sim.s.land[b.at]!.t} level={b.level} variant={b.id} hurt={b.hurt} />
      </button>
      <div>
        <b>{d.name}</b>
        <small class={ok ? '' : 'wont'}>{text}</small>
        <small>
          <Clears sim={sim} it={b} />
        </small>
      </div>
      {max > 0 && (
        <>
          <Tip plain tip="Fills its places before anywhere else does, when there aren’t enough hands to go round.">
            <button type="button" class={`chip ${b.first ? 'on' : ''}`} aria-pressed={b.first} onClick={() => act({ t: 'first', id: b.id, on: !b.first })}>
              <Icon name="flag" size={13} /> First pick
            </button>
          </Tip>
          <Stepper label={`Hands at the ${lower(d.name)}`} value={wanted(b)} min={0} max={max} set={(n) => act({ t: 'hands', id: b.id, want: n })} />
        </>
      )}
    </li>
  );
}

function Workplaces({ sim }: { sim: Sim }) {
  const works = sim.s.buildings.filter((b) => BUILDINGS[b.what].hands > 0).sort((a, b) => Number(b.first) - Number(a.first) || a.id - b.id);
  const free = idle(sim).filter((p) => p.sick === 0);
  const jobs = vacancies(sim);
  return (
    <Card title="Workplaces" badge="tools" aside={jobs > 0 ? `${plural(jobs, 'place')} to fill` : 'Every place filled'}>
      <p class={free.length > 0 ? 'said' : 'said soft'}>
        {free.length > 0
          ? `${free.length === 1 ? `${free[0]!.name} has` : `${free.length} settlers have`} no job. ${free.some((p) => p.site !== null) ? 'They’re helping on a building site.' : 'They’re paid nothing and enjoy it less every day.'}`
          : 'Settlers fill the places themselves. Say how many you want in each, and who gets first pick.'}
      </p>
      <ul class="works">
        {works.map((b) => (
          <Workplace key={b.id} sim={sim} b={b} />
        ))}
      </ul>
    </Card>
  );
}

/** What somebody does, in a few words. */
export function doing(sim: Sim, p: Settler): string {
  if (p.sick > 0) return `Ill for ${plural(p.sick, 'more day')}`;
  const at = sim.plan.byId.get(p.job ?? p.site ?? -1);
  if (!at) return 'Nothing to do';
  return p.job !== null ? BUILDINGS[at.what].name : `Helping build the ${lower(BUILDINGS[at.what].name)}`;
}

function Settlers({ sim }: { sim: Sim }) {
  const list = [...sim.s.settlers].sort((a, b) => a.mood - b.mood || a.id - b.id);
  return (
    <Card title="Settlers" badge="people" aside="Unhappiest first">
      <ul class="folk">
        {list.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => pick({ k: 'settler', id: p.id })}>
              <Bust art={settlerArt(p.look)} size={44} tint={p.job === null ? undefined : bandOf(BUILDINGS[sim.plan.byId.get(p.job)!.what].group)} />
              <span class="folk-who">
                <b>{p.name}</b>
                <small>{doing(sim, p)}</small>
              </span>
              <span class="folk-mood">
                <small>
                  {spirits(p.mood)}
                  {p.mood < 50 && `: ${grievance(sim, p)}`}
                </small>
                <Meter value={p.mood} label={`Mood of ${p.name}`} tone={p.mood < 45 ? 'low' : ''} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function People({ sim }: { sim: Sim }) {
  const m = mood(sim);
  const list = complaints(sim);
  const lines: Line[] = [];
  const coming = arrivals(sim, lines);
  return (
    <>
      <Card title="The colony" badge="people">
        <div class="figures">
          <Stat badge="mood" name={spirits(m)} tip="The average of everybody’s mood, out of 100. Press a settler to see what theirs is made of.">
            {Math.round(m)}%
          </Stat>
          <Stat badge="bed" name="settlers and beds" tip="Nobody new comes without a bed to come to.">
            {num(sim.s.settlers.length)}
            <i>/{num(beds(sim))}</i>
          </Stat>
          <Stat badge="gate" name="new settlers a day" tip={() => <Sum title="Word gets round" lines={lines} places={2} total={`${Math.round(coming * 100) / 100} a day`} />}>
            {num(Math.round(coming * 100) / 100)}
          </Stat>
        </div>
        <p class="said">
          {list.length === 0
            ? 'Nobody has anything to complain about, which some of them find unsettling.'
            : `They say: ${list.slice(0, 3).map(([why, n]) => `${why} (${n})`).join(', ')}.`}
        </p>
      </Card>
      <Terms sim={sim} />
      <Seg
        label="Show"
        options={[
          { id: 'work', name: 'Workplaces' },
          { id: 'settlers', name: 'Settlers' },
        ]}
        value={ui.people}
        set={(people) => setUi({ people })}
      />
      {ui.people === 'work' ? <Workplaces sim={sim} /> : <Settlers sim={sim} />}
    </>
  );
}
