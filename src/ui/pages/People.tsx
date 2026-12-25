/** Who lives here, where they work, how they're taking it, and what they're paid. */
import { setUi, ui } from '../../app/store';
import { B, BUILDABLE, BUILDINGS, CHARTERS, GOODS, OFFICERS, ON_SHOW, RESOLVES, SEASONS, TRADES, type BuildingId, type OfficerId } from '../../data';
import { OFFICER_ART, settlerArt } from '../../render/art/cast';
import { Masterpiece } from '../../render/art/masterpieces';
import { Vacancy } from '../../render/vacancy';
import {
  arrivals, atHome, bentOf, canHire, canImprove, clears, crewOf, entries, feeOf, freeSeats, goingWage, grievance, idle, inDays, inWords, listed, lower, mastered, nextHand, nextToImprove, now, num, open, output, places,
  plural, priceToImprove, seated, seats, sentence, shopPrice, spirits, strides, titleOf, upper, vacancies, wanted, yearOf,
  type Building, type Line, type Policy, type Provisions, type Settler, type Sim,
} from '../../sim';
import { Away, Bust, Fold, Marks, Meter, Part, Press, Seg, Stepper, Term } from '../bits';
import { act, pick } from '../control';
import { Icon } from '../Icon';
import { better, marks, soFar, status, tenth } from '../say';
import { Pay } from '../Short';
import { Sum, Tip } from '../Tip';
import { complaints } from '../TopBar';
import { Plot } from './Build';

// ---------------------------------------------------------------------------------------------
// Jobs
// ---------------------------------------------------------------------------------------------

/**
 * One workplace: anything that's wrong with it, whether it's losing money, and how many people you'd like in it. The rest is in its file.
 * One of several goes by what it makes.
 */
function Workplace({ sim, b, among = false }: { sim: Sim; b: Building; among?: boolean }) {
  const d = BUILDINGS[b.what];
  const { text, ok, dull } = status(sim, b);
  const max = places(b);
  const loss = open(b) ? -Math.round(clears(sim, b) ?? 0) : 0;
  const [made] = among ? entries(output(sim, b)) : [];
  return (
    <li class="work">
      <button type="button" class="row" onClick={() => pick({ k: 'building', id: b.id })}>
        <Plot what={b.what} on={sim.s.land[b.at]!.t} level={b.level} variant={b.id} hurt={b.hurt} />
        <span>
          <b>
            {made ? `${tenth(made[1])} ${lower(GOODS[made[0]].name)} a day` : d.name}
            {b.first && <Icon name="flag" size={12} />}
          </b>
          {!dull ? <small class={ok ? '' : 'wont'}>{text}</small> : among && b.level > 1 && <small>Improved {b.level === 2 ? 'once' : 'twice'}</small>}
          {loss > 0 && <small class="wont">Loses {num(loss)} a day</small>}
        </span>
      </button>
      {max > 0 && <Stepper label={`Hands at the ${lower(d.name)}`} value={wanted(b)} min={0} max={max} set={(n) => act({ t: 'hands', id: b.id, want: n })} />}
    </li>
  );
}

/** What's the matter in a trade: whatever's wrong with most of it, or how short of hands it is. Nothing, if it's getting on with it. */
function trouble(sim: Sim, list: readonly Building[]): { text: string; ok: boolean } | null {
  const all = new Map<string, number>();
  for (const b of list) {
    const { text, ok } = status(sim, b);
    if (!ok) all.set(text, (all.get(text) ?? 0) + 1);
  }
  const [worst] = [...all].sort((a, b) => b[1] - a[1]);
  if (worst) return { text: worst[1] === list.length ? worst[0] : `${num(worst[1])} of ${num(list.length)}: ${lower(worst[0])}`, ok: false };
  const [crew, want] = [list.reduce((n, b) => n + crewOf(sim, b.id).length, 0), list.reduce((n, b) => n + wanted(b), 0)];
  return crew < want ? { text: `Working, ${num(crew)} of ${plural(want, 'hand')}`, ok: true } : null;
}

/** Everywhere in the same trade, on one line. Say how many people you'd like in it, and they go where they'd do most good. */
function Trade({ sim, what, list }: { sim: Sim; what: BuildingId; list: Building[] }) {
  const { name } = BUILDINGS[what];
  const on = ui.works === what;
  const woe = trouble(sim, list);
  const loss = -Math.round(list.reduce((n, b) => n + (open(b) ? (clears(sim, b) ?? 0) : 0), 0));
  const [value, max] = [list.reduce((n, b) => n + wanted(b), 0), list.reduce((n, b) => n + places(b), 0)];
  const next = nextToImprove(sim, list);
  const set = (n: number): void => {
    const b = nextHand(sim, list, n > value);
    if (b) act({ t: 'hands', id: b.id, want: wanted(b) + (n > value ? 1 : -1) });
  };
  return (
    <li class={`work ${on ? 'on' : ''}`}>
      <button type="button" class="row" aria-expanded={on} onClick={() => setUi({ works: on ? null : what })}>
        <Plot what={what} on={sim.s.land[list[0]!.at]!.t} level={list[0]!.level} variant={list[0]!.id} />
        <span>
          <b>
            {name} <small>× {num(list.length)}</small>
            {list.some((b) => b.first) && <Icon name="flag" size={12} />}
          </b>
          {woe && <small class={woe.ok ? '' : 'wont'}>{woe.text}</small>}
          {loss > 0 && <small class="wont">Loses {num(loss)} a day</small>}
        </span>
      </button>
      {max > 0 && <Stepper label={`Hands in all, ${lower(name)}`} value={value} min={0} max={max} set={set} />}
      {on && (
        <div class="more">
          <ul class="list works">
            {list.map((b) => (
              <Workplace key={b.id} sim={sim} b={b} among />
            ))}
          </ul>
          {next && <Pay once label="Improve one of them" sim={sim} can={canImprove(sim, next)} price={priceToImprove(sim, next)} go={() => act({ t: 'improve', id: next.id })} note={better(what)} />}
        </div>
      )}
    </li>
  );
}

/** Who's spare and what's going, in a sentence. */
function going(sim: Sim): string {
  const free = idle(sim).filter((p) => p.sick === 0);
  const jobs = vacancies(sim);
  if (free.length > 0) {
    const [who, are] = free.length === 1 ? [`${free[0]!.name} has`, 'is'] : [`${num(free.length)} settlers have`, 'are'];
    return `${who} no job${free.some((p) => p.site !== null) ? `, and ${are} helping to build` : ''}.`;
  }
  if (jobs > 0) return `${plural(jobs, 'place')} to fill. Somebody will come when there’s somebody spare.`;
  return 'Every place is filled. Settlers find their own work: you say how many each place gets.';
}

function Jobs({ sim }: { sim: Sim }) {
  const works = BUILDABLE.map((d) => sim.s.buildings.filter((b) => b.what === d.id && d.hands > 0)).filter((list) => list.length > 0);
  return (
    <>
      <p class="said">{going(sim)}</p>
      <ul class="list works">
        {works.map((list) => (list.length > 1 ? <Trade key={list[0]!.what} sim={sim} what={list[0]!.what} list={list} /> : <Workplace key={list[0]!.what} sim={sim} b={list[0]!} />))}
      </ul>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Settlers
// ---------------------------------------------------------------------------------------------

/** What somebody born to it is called. */
export const born = (p: Settler): string => `a born ${BUILDINGS[bentOf(p)].folk}`;

/** What somebody does, in a few words. */
export function doing(sim: Sim, p: Settler): string {
  if (p.sick > 0) return `Ill for ${plural(p.sick, 'more day')}`;
  const at = sim.plan.byId.get(p.job ?? p.site ?? -1);
  if (!at) return 'Nothing to do';
  const { folk, name } = BUILDINGS[at.what];
  if (p.job === null) return `Helping build the ${lower(name)}`;
  return p.trade === at.what && mastered(p) ? `Master ${folk}` : upper(folk!);
}

/** The same, with what they'd be better at. */
function calling(sim: Sim, p: Settler): string {
  if (p.sick > 0) return doing(sim, p);
  if (!atHome(sim, p)) return `${doing(sim, p)}, but ${born(p)}`;
  return mastered(p) ? doing(sim, p) : `${doing(sim, p)}, and born to it`;
}

function Settlers({ sim }: { sim: Sim }) {
  const list = [...sim.s.settlers].sort((a, b) => a.mood - b.mood || a.id - b.id);
  return (
    <ul class="list folk">
      {list.map((p) => (
        <li key={p.id}>
          <button type="button" class="row" onClick={() => pick({ k: 'settler', id: p.id })}>
            <Bust art={settlerArt(p.look)} size={44} />
            <span>
              <b>{p.name}</b>
              <small>{calling(sim, p)}</small>
            </span>
            <small class={p.mood < 45 ? 'wont' : ''}>
              {spirits(p.mood)}
              {p.mood < 50 && `: ${grievance(sim, p)}`}
            </small>
          </button>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------------------------
// Terms
// ---------------------------------------------------------------------------------------------

const PROVISIONS: { id: Provisions; name: string }[] = [
  { id: 'full', name: 'Full price' },
  { id: 'half', name: 'Half price' },
  { id: 'free', name: 'Free' },
];

/** What you pay them, what they pay you, and what they think of it. */
function Terms({ sim }: { sim: Sim }) {
  const { wage, rent, provisions } = sim.s.policy;
  const { length } = sim.s.settlers;
  const working = sim.s.settlers.filter((p) => p.job !== null || p.site !== null).length;
  const { MOOD } = B;
  const feel = (n: number): string => (n === 0 ? 'doesn’t change anybody’s mood' : `${n > 0 ? 'adds' : 'takes'} ${tenth(Math.abs(n))} ${n > 0 ? 'to' : 'off'} everybody’s mood`);
  const expected: Line[] = [];
  const usual = goingWage(sim, expected);
  const paid = Math.max(-MOOD.wageMax, Math.min(MOOD.wageMax, MOOD.wage * (wage - usual)));
  const set = (policy: Partial<Policy>): void => void act({ t: 'policy', set: policy });
  const list = complaints(sim);
  const lines: Line[] = [];
  const coming = arrivals(sim, lines);
  return (
    <>
      <ul class="list terms">
        <Term
          name="Wages"
          note={wage < usual ? `They expect ${tenth(usual)}` : `${num(Math.round(wage * working))} a day in all`}
          tip={() => (
            <>
              <Sum title="What people expect here" lines={expected} places={1} total={`${tenth(usual)} a day`} />
              <p>
                {wage === usual ? 'It’s what you pay, to everybody who works that day.' : `You pay ${tenth(wage)}, to everybody who works that day. It ${feel(paid)}.`}
                {wage < usual && ' Now and then somebody leaves for a better offer, and it’s usually somebody good.'}
              </p>
            </>
          )}
        >
          <Stepper label="Wages" value={wage} min={B.WAGE.min} max={B.WAGE.max} step={B.WAGE.step} show={`${tenth(wage)} a day`} set={(n) => set({ wage: n })} />
        </Term>
        <Term name="Rent" note={`${num(Math.round(rent * length))} a day in all`} tip={`From everybody with a home, every evening. ${tenth(rent)} a day ${feel(-MOOD.rent * (rent - B.RENT.start))}.`}>
          <Stepper label="Rent" value={rent} min={B.RENT.min} max={B.RENT.max} step={B.RENT.step} show={`${tenth(rent)} a day`} set={(n) => set({ rent: n })} />
        </Term>
        <Term
          name="Food and fuel"
          note="What your store charges them"
          tip={() => (
            <>
              <p>What your store charges settlers for food and firewood. They pay the market price unless you say otherwise.</p>
              <p>
                Half price adds {MOOD.provisions.half} to everybody’s mood, and free adds {MOOD.provisions.free}. Bread is {tenth(shopPrice(sim, 'bread'))} today.
              </p>
            </>
          )}
        >
          <Seg label="Food and fuel" small options={PROVISIONS} value={provisions} set={(id) => set({ provisions: id })} />
        </Term>
      </ul>
      <Part title="What they say">
        <p>
          {list.length === 0
            ? 'Nobody has anything to complain about, which some of them find unsettling.'
            : `${list.slice(0, 3).map(([why, n], i) => `${i ? why : why[0]!.toUpperCase() + why.slice(1)} (${num(n)})`).join(', ')}.`}{' '}
          Word gets round, and{' '}
          <Tip tip={() => <Sum title="Word gets round" lines={lines} places={2} total={`${Math.round(coming * 100) / 100} a day`} />}>
            {coming < 0.005 ? 'nobody new is coming' : `brings ${num(Math.round(coming * 100) / 100)} new settlers a day`}
          </Tip>
          .
        </p>
      </Part>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The Hall
// ---------------------------------------------------------------------------------------------

/** Somebody with a seat, or who'd like one. */
function Officer({ sim, id }: { sim: Sim; id: OfficerId }) {
  const { name, post, effects, text } = OFFICERS[id];
  const mine = seated(sim, id);
  const can = canHire(sim, id);
  const open = ui.officer === id;
  return (
    <Fold
      open={open}
      flip={() => setUi({ officer: open ? null : id })}
      picture={<Bust art={OFFICER_ART[id]} size={52} />}
      name={name}
      under={
        <>
          {post}. {sentence(effects)}
        </>
      }
      end={
        <small>
          <Marks>{tenth(feeOf(sim, id))}</Marks> a day
        </small>
      }
    >
      <p>{text}</p>
      {mine ? (
        <Press
          can
          go={() =>
            setUi({
              confirm: {
                title: `Let ${name} go?`,
                text: `They’d be out by supper, and so would what they do for you. Somebody else might not come along until ${nextSeason(sim)}.`,
                yes: 'Let them go',
                danger: true,
                run: () => void act({ t: 'dismiss', who: id }),
              },
            })
          }
        >
          Let them go
        </Press>
      ) : (
        <>
          <Press main can={can.ok} go={() => act({ t: 'hire', who: id })}>
            Give them a seat
          </Press>
          {!can.ok && <p class="soft">{can.why}</p>}
        </>
      )}
    </Fold>
  );
}

const nextSeason = (sim: Sim): string => SEASONS[(now(sim) + 1) % 4]!.toLowerCase();

/** How many seats there are, and what's to be done about it. */
function room(sim: Sim): string {
  const [all, free] = [seats(sim), freeSeats(sim)];
  const later = CHARTERS.slice(sim.s.rank + 1).find((c) => c.seats > CHARTERS[sim.s.rank]!.seats);
  if (all === 0) return sim.s.rank === 0 ? 'There’s a chair at the Hall for somebody useful, and nobody in it. It comes with a village charter.' : 'The lease says that nobody’s to have a seat at the Hall. You’ve only got me.';
  if (free > 0) return `You’ve ${free === all ? (all === 1 ? 'a seat' : plural(all, 'seat')) : `${plural(free, 'more seat')}`} at the Hall, for whoever’d be the most use.`;
  return `Every seat at the Hall is taken.${later ? ` There’s another with a ${later.name.toLowerCase()}.` : ''}`;
}

/** What you said you'd do this year. */
function Resolution({ sim }: { sim: Sim }) {
  const r = sim.s.resolve;
  if (!r) return null;
  const [has, needs] = strides(sim, r);
  return (
    <Part title="This year’s resolution">
      <p>
        {titleOf(r)}. {RESOLVES[r.id].text}
      </p>
      {needs > 1 && <Meter value={has} max={needs} label={titleOf(r)} />}
      <p class="soft">
        {soFar(sim, r)}, with {inDays(sim, r.until)} left. It’s worth {marks(r.marks)} and {r.standing} standing.
      </p>
    </Part>
  );
}

/** What people have made to prove they've mastered a trade, and who's still got it to do. */
function OnShow({ sim }: { sim: Sim }) {
  const { shown } = sim.s;
  if (shown.length === 0) return null;
  const left = TRADES.filter((t) => !shown.some((m) => m.of === t)).map((t) => BUILDINGS[t].folk!);
  return (
    <Away name={`On show: ${plural(shown.length, 'masterpiece')}`}>
      {() => (
        <>
          <ul class="list show">
            {shown.map((m) => {
              const { name, text } = BUILDINGS[m.of].masterpiece!;
              return (
                <li key={m.of}>
                  <Masterpiece of={m.of} size={72} />
                  <span>
                    <b>{name}</b>
                    <small>{text}</small>
                    <small>
                      {m.by}, year {yearOf(m.day * B.HOURS)}
                    </small>
                  </span>
                </li>
              );
            })}
          </ul>
          <p class="soft">
            Each is {inWords(ON_SHOW)}, for everybody.{left.length > 0 && ` There’s room for something by a master ${listed(left, 'or')}.`}
          </p>
        </>
      )}
    </Away>
  );
}

function Hall({ sim }: { sim: Sim }) {
  const { household, candidates } = sim.s;
  return (
    <>
      <p class="said">{room(sim)}</p>
      {seats(sim) === 0 && (
        <div class="empty">
          <Vacancy />
        </div>
      )}
      {household.length > 0 && (
        <ul class="list">
          {household.map((o) => (
            <Officer key={o.id} sim={sim} id={o.id} />
          ))}
        </ul>
      )}
      {seats(sim) > 0 && candidates.length > 0 && (
        <Part title="Looking for a place" aside={<small>until {nextSeason(sim)}</small>}>
          <ul class="list">
            {candidates.map((id) => (
              <Officer key={id} sim={sim} id={id} />
            ))}
          </ul>
        </Part>
      )}
      <Resolution sim={sim} />
      <OnShow sim={sim} />
    </>
  );
}

export function People({ sim }: { sim: Sim }) {
  return (
    <>
      <Seg
        label="Show"
        options={[
          { id: 'work', name: 'Jobs' },
          { id: 'settlers', name: 'Settlers' },
          { id: 'terms', name: 'Terms' },
          { id: 'hall', name: 'The Hall', dot: ui.people !== 'hall' && freeSeats(sim) > 0 && sim.s.candidates.length > 0 },
        ]}
        value={ui.people}
        set={(people) => setUi({ people })}
      />
      {ui.people === 'work' && <Jobs sim={sim} />}
      {ui.people === 'settlers' && <Settlers sim={sim} />}
      {ui.people === 'terms' && <Terms sim={sim} />}
      {ui.people === 'hall' && <Hall sim={sim} />}
    </>
  );
}
