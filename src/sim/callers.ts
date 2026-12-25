/** People who come to the Hall wanting an answer: who, when, and what they can be told. */
import { B, CALLERS, CALLER_LIST, GOODS, RESOLVES, type CallerDef, type CallerId, type ChoiceDef, type Outcome, type Price } from '../data';
import { DUST, EMPTY, OK, at, count, entries, going, hours, no, now, pay, take, tally } from './core';
import { inDays } from './crown';
import { lower, num } from './format';
import { met } from './goals';
import { befall, priceFor } from './outcome';
import { drafts, resolve, titleOf } from './resolve';
import { between, chance, pick, rnd } from './rng';
import type { Caller, Result, Sim, Upshot } from './types';

/** Whoever is one of your own people, and has to have a name. */
const OWN = new Set(CALLER_LIST.filter((c) => JSON.stringify(c).includes('{who}')).map((c) => c.id));

/** What's said, with whoever it's about filled in. */
export const spoken = (text: string, c: Pick<Caller, 'who'>): string => text.replaceAll('{who}', c.who ?? 'somebody');
export const callerAt = (sim: Sim, id: CallerId): Caller | undefined => sim.s.callers.find((c) => c.id === id);
/** Whoever ought to be seen first: anybody who won't wait to be noticed, and then whoever has waited longest. */
export const foremost = (sim: Sim): Caller | undefined => sim.s.callers.find((c) => CALLERS[c.id].urgent) ?? sim.s.callers[0];
/** Somebody who can be seen when you've time. */
const patient = (c: Caller): boolean => !CALLERS[c.id].urgent;

// ---------------------------------------------------------------------------------------------
// Coming
// ---------------------------------------------------------------------------------------------

const outcomes = (def: CallerDef): Outcome[] => def.choices.flatMap((c) => (c.risk ? [c.then, c.risk.or] : [c.then]));

/** Whether somebody would come today. Nobody offers you what you've already got. */
export function comes(sim: Sim, def: CallerDef): boolean {
  if (def.once && count(sim, `called.${def.id}`) > 0) return false;
  if (def.seasons && !def.seasons.includes(now(sim))) return false;
  if (outcomes(def).some((o) => o.starts && going(sim, o.starts))) return false;
  return (def.when ?? []).every((c) => met(sim, c));
}

/** Puts somebody at the door. */
export function call(sim: Sim, id: CallerId): void {
  const { s } = sim;
  if (callerAt(sim, id)) return;
  const c: Caller = { id, until: s.tick + hours(CALLERS[id].waits) };
  if (OWN.has(id) && s.settlers.length) c.who = pick(s, 'callers', s.settlers).name;
  if (id === 'newyear') c.drafts = drafts(sim);
  s.callers.push(c);
  tally(sim, `called.${id}`);
  sim.out.push({ t: 'caller', id, ...(c.who ? { who: c.who } : {}) });
}

/** Morning: whoever said they'd be back, and whoever happens to be passing. */
export function knock(sim: Sim): void {
  const { s } = sim;
  for (const l of [...s.later]) {
    if (s.tick < l.at) continue;
    s.later = s.later.filter((x) => x !== l);
    call(sim, l.who);
  }
  if (s.tick < s.nextCaller) return;
  // One at a time, and nobody while the gates are shut.
  const could = s.callers.some(patient) || going(sim, 'quarantine') ? [] : CALLER_LIST.filter((c) => c.weight > 0 && comes(sim, c));
  if (could.length === 0) return void (s.nextCaller = at(s.tick, B.CALL.wait, 0));
  const odds = could.map((c) => c.weight / (1 + B.CALL.again * count(sim, `called.${c.id}`)));
  let roll = rnd(s, 'callers') * odds.reduce((a, b) => a + b, 0);
  const n = odds.findIndex((w) => (roll -= w) < 0);
  call(sim, (could[n] ?? could[0]!).id);
  s.nextCaller = at(s.tick, between(s, 'callers', B.CALL.min, B.CALL.max), 0);
}

// ---------------------------------------------------------------------------------------------
// Going
// ---------------------------------------------------------------------------------------------

/** One thing they could be told, what it costs, what may come of it, and whether you can say it. */
export interface Answer {
  /** Its place in the list, which is how it's sent. */
  n: number;
  def: ChoiceDef;
  price: Price;
  can: Result;
  /** What comes of it: always, or this often, and otherwise the other. */
  odds: number;
  then: Upshot[];
  or: Upshot[];
}

/** What's in the data, after anything that was drawn up on the night. */
function choices(c: Caller): ChoiceDef[] {
  const extra = (c.drafts ?? []).map((r): ChoiceDef => ({ label: titleOf(r), text: RESOLVES[r.id].text, then: { says: 'I’ve written it down. I used the ink that doesn’t come out.' } }));
  return [...extra, ...CALLERS[c.id].choices];
}

function affordable(sim: Sim, { marks, goods }: Price): Result {
  const { coin, stock } = sim.s;
  if (marks > 0 && coin < 0) return no(EMPTY);
  if (marks > coin && marks > 0) return no(`You have ${num(Math.floor(coin))} marks.`);
  const short = entries(goods).find(([g, n]) => stock[g] + DUST < n)?.[0];
  return short ? no(`You have ${num(Math.floor(stock[short]))} ${lower(GOODS[short].name)}.`) : OK;
}

/** Everything they could be told. Some answers are only there if you've somebody, or something, to say them with. */
export function answers(sim: Sim, c: Caller): Answer[] {
  return choices(c).flatMap((def, n): Answer[] => {
    if (def.needs && !met(sim, def.needs)) return [];
    const price = priceFor(sim, def.pays);
    const draft = c.drafts?.[n];
    const reward: Upshot[] = draft ? [{ text: `+${num(draft.marks)} marks and +${draft.standing} standing, if it’s done in time`, tone: 'good' }] : [];
    return [{
      n, def, price, can: affordable(sim, price), odds: def.risk?.odds ?? 1,
      then: [...befall(sim, def.then, c.id, false), ...reward], or: def.risk ? befall(sim, def.risk.or, c.id, false) : [],
    }];
  });
}

function give(sim: Sim, c: Caller, n: number, late: boolean): void {
  const { s } = sim;
  const def = choices(c)[n]!;
  const { marks, goods } = priceFor(sim, def.pays);
  s.callers = s.callers.filter((x) => x !== c);
  pay(sim, 'callers', -marks);
  for (const [g, qty] of entries(goods)) take(sim, g, qty, 'used');
  const o = def.risk && !chance(s, 'callers', def.risk.odds) ? def.risk.or : def.then;
  const upshots = befall(sim, o, c.id, true);
  const draft = c.drafts?.[n];
  if (draft) resolve(sim, draft);
  sim.out.push({ t: 'answered', id: c.id, says: spoken(o.says, c), upshots, late, ...(c.who ? { who: c.who } : {}) });
}

export function answer(sim: Sim, id: CallerId, choice: number): Result {
  const c = callerAt(sim, id);
  if (!c) return no('They’ve gone.');
  const got = answers(sim, c).find((a) => a.n === choice);
  if (!got) return no('That wasn’t one of the answers.');
  if (got.can.ok) give(sim, c, choice, false);
  return got.can;
}

/** The answer they'll take silence for. */
export const silent = (c: Caller): number => (c.drafts?.length ?? 0) + (CALLERS[c.id].silence ?? CALLERS[c.id].choices.length - 1);

/** Every hour: anybody who has waited as long as they said they would stops waiting. */
export function giveUp(sim: Sim): void {
  for (const c of [...sim.s.callers]) if (sim.s.tick >= c.until) give(sim, c, silent(c), true);
}

/** Who's waiting, for a list of things to see to. */
export const waiting = (sim: Sim, c: Caller): string => `At the door: ${spoken(CALLERS[c.id].name, c)}. ${inDays(sim, c.until)} left.`;
