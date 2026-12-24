/**
 * Plays everybody in players.ts for years on end, on every core there is, checks every number in every game every day, and then judges how
 * it all went: `npm run soak -- [islands] [--md]`. It exits with 1 if anything broke, or if the game isn't the one DESIGN.md says it is.
 */
import { fork, type ChildProcess } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { B, BUILDING_LIST, CHARTERS, LEASE_LIST, type BuildingId, type LeaseId } from '../../src/data';
import { canPetition, create, dayOf, isGreat, mood, netWorth, valuation, wake, type Ending, type GameState, type Sim } from '../../src/sim';
import { pack, unpack } from '../../src/sim/save';
import { PLAYERS, roundTrip, type Kind } from './players';
import { watch } from './watch';

const YEAR = B.DAYS * 4;

// ---------------------------------------------------------------------------------------------
// One game
// ---------------------------------------------------------------------------------------------

interface Job {
  who: string;
  lease: LeaseId;
  seed: number;
  years: number;
  /** Saves and opens the game again every day, at a different hour each time. */
  reopen?: boolean;
}

/** How things stood at the end of a year. */
interface Stand {
  coin: number;
  worth: number;
  people: number;
  mood: number;
  standing: number;
  rank: number;
  value: number;
  /** Days in it when nothing came up, and things that wanted an answer. */
  quiet: number;
  asked: number;
}

interface Played extends Job {
  fault: string | null;
  over: Ending | null;
  /** Days it lasted, the day each charter came, and the day it was won. */
  days: number;
  ranks: number[];
  won: number | null;
  years_: Stand[];
  /** What it was worth to the valuer on the day it was won, the most it ever was after that, and when. */
  then: number;
  best: number;
  bestDay: number;
  /** Days with everything but one thing needed for the next charter, by which thing it was. */
  waits: Record<string, number>;
  built: BuildingId[];
  count: Record<string, number>;
  /** What it all came to, to be compared with the same game played again. */
  sum: string;
  ms: number;
}

/** What would stop the next charter, if anything. */
function lacks(sim: Sim): string[] {
  const { s } = sim;
  const next = CHARTERS[s.rank + 1];
  if (!next || canPetition(sim).ok) return [];
  return [
    ...(s.settlers.length < next.settlers ? ['people'] : []),
    ...(s.standing < next.standing ? ['standing'] : []),
    ...(next.great && !isGreat(sim) ? ['great work'] : []),
    ...(s.settlers.length >= next.settlers && s.standing >= next.standing && (!next.great || isGreat(sim)) ? ['money'] : []),
  ];
}

function playOne(job: Job): Played {
  const from = performance.now();
  const sim = create({ seed: job.seed, lease: job.lease, name: 'Soak' });
  const { daily, hourly } = PLAYERS[job.who]!.sit(job.seed);
  const out: Played = {
    ...job, fault: null, over: null, days: 0, ranks: [], won: null, years_: [], then: 0, best: 0, bestDay: 0, waits: {}, built: [], count: {}, sum: '', ms: 0,
  };
  let [quiet, asked, day] = [0, 0, 0];
  const each = (): void => {
    const { s } = sim;
    let something = false;
    for (const e of sim.out) {
      const asks = e.t === 'offer' || e.t === 'caller' || e.t === 'visitor';
      if (asks) asked++;
      if (asks || ['event', 'omen', 'built', 'charter', 'goal', 'master', 'resolved', 'back', 'friend'].includes(e.t)) something = true;
      out.count[e.t] = (out.count[e.t] ?? 0) + 1;
      if (e.t === 'charter') out.ranks[e.rank] = dayOf(s.tick);
      if (e.t === 'won' && e.how === 'charter') out.won = dayOf(s.tick);
    }
    sim.out.length = 0;
    if (!something) quiet++;
    const short = lacks(sim);
    if (short.length === 1) out.waits[`${s.rank + 1} ${short[0]}`] = (out.waits[`${s.rank + 1} ${short[0]}`] ?? 0) + 1;
    if (s.won) {
      const value = valuation(sim);
      if (!out.then) out.then = value;
      if (value > out.best) [out.best, out.bestDay] = [value, dayOf(s.tick)];
    }
    day++;
    if (day % YEAR !== 0) return;
    out.years_.push({
      coin: s.coin, worth: netWorth(sim), people: s.settlers.length, mood: mood(sim), standing: s.standing, rank: s.rank, value: valuation(sim), quiet, asked,
    });
    [quiet, asked] = [0, 0];
  };
  try {
    watch(sim, job.years * YEAR, () => {
      daily(sim);
      each();
      // Every fifth season, so that it comes to all of them in turn.
      if (day % (B.DAYS * 5) === 0) {
        const trick = roundTrip(sim);
        if (trick) throw new Error(`Day ${dayOf(sim.s.tick)}: ${trick}`);
      }
    }, (at) => {
      hourly?.(at);
      // A page turned half way through anything at all.
      if (job.reopen && at.s.tick % (B.HOURS + 1) === 0) {
        const { state } = unpack(pack(at.s, 0));
        if (!state) throw new Error(`Day ${dayOf(at.s.tick)}: the game wouldn’t open its own save.`);
        Object.assign(at, wake(state as GameState), { out: at.out });
      }
    });
  } catch (e) {
    out.fault = e instanceof Error ? e.message : String(e);
  }
  const { s } = sim;
  out.over = s.over;
  out.days = dayOf(s.tick);
  out.built = [...new Set(s.buildings.map((b) => b.what))];
  out.sum = JSON.stringify(s);
  out.ms = performance.now() - from;
  return out;
}

// ---------------------------------------------------------------------------------------------
// All of them
// ---------------------------------------------------------------------------------------------

function jobs(islands: number): Job[] {
  const list: Job[] = [];
  const add = (who: string, leases: readonly LeaseId[], n: number, years: number): void => {
    for (const lease of leases) for (let seed = 1; seed <= n; seed++) list.push({ who, lease, seed, years });
  };
  const all = LEASE_LIST.map((l) => l.id);
  add('bot', all, islands, 9);
  add('steward', all, islands, 9);
  add('nobody', all, islands, 6);
  add('allowance', ['fair'], Math.ceil(islands / 2), 6);
  for (const [who, { kind }] of Object.entries(PLAYERS)) {
    if (kind === 'greedy') add(who, ['fair'], islands, 7);
    if (kind === 'hostile') add(who, all, Math.ceil(islands / 2), 3);
  }
  // The same game twice, once with somebody turning the page every day.
  for (const reopen of [false, true]) list.push({ who: 'bot', lease: 'hard', seed: 77, years: 3, reopen });
  return list;
}

/** Hands them out, the longest first, to as many processes as there are cores. */
async function playAll(list: Job[]): Promise<Played[]> {
  const left = [...list].sort((a, b) => b.years * (PLAYERS[b.who]!.kind === 'idle' ? 0.2 : 1) - a.years * (PLAYERS[a.who]!.kind === 'idle' ? 0.2 : 1));
  const done: Played[] = [];
  const workers: Promise<void>[] = Array.from({ length: Math.min(availableParallelism(), left.length) }, () => new Promise((finish, fail) => {
    const child: ChildProcess = fork(fileURLToPath(import.meta.url), { env: { ...process.env, SOAK: 'player' } });
    const next = (): void => {
      const job = left.shift();
      if (job) child.send(job);
      else child.disconnect();
    };
    child.on('message', (played: Played) => {
      done.push(played);
      next();
    });
    child.on('error', fail);
    child.on('exit', (code) => (code === 0 ? finish() : fail(new Error(`A player left with ${code}`))));
    next();
  }));
  await Promise.all(workers);
  return done;
}

// ---------------------------------------------------------------------------------------------
// The verdict
// ---------------------------------------------------------------------------------------------

const middle = (list: readonly number[]): number => {
  const sorted = [...list].sort((a, b) => a - b);
  return sorted.length ? (sorted[Math.floor((sorted.length - 1) / 2)]! + sorted[Math.ceil((sorted.length - 1) / 2)]!) / 2 : NaN;
};
const mean = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0) / list.length;
/** Years are counted from 1. Somebody who never got there is put down as getting there at the very end. */
const yearOf = (days: number): number => days / YEAR + 1;
const whole = (n: number): string => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-GB') : '-');
const year = (n: number): string => (Number.isFinite(n) ? `y${n.toFixed(1)}` : '-');

interface Verdict {
  says: string;
  ok: boolean;
  why: string;
}

function judge(all: Played[]): Verdict[] {
  const of = (who: string, lease?: LeaseId): Played[] => all.filter((p) => p.who === who && p.seed !== 77 && (!lease || p.lease === lease));
  const kind = (k: Kind): string[] => Object.entries(PLAYERS).filter(([, p]) => p.kind === k).map(([who]) => who);
  const won = (list: Played[], by = Infinity): number => list.filter((p) => p.won !== null && yearOf(p.won) <= by).length / list.length;
  const when = (list: Played[]): number => middle(list.map((p) => yearOf(p.won ?? p.years * YEAR)));
  const at = (list: Played[], n: number, what: keyof Stand): number => middle(list.map((p) => p.years_[n - 1]?.[what] ?? 0));
  const verdicts: Verdict[] = [];
  const say = (says: string, ok: boolean, why: string): void => void verdicts.push({ says, ok, why });
  const part = (n: number): string => `${Math.round(n * 100)}%`;

  const faults = all.filter((p) => p.fault);
  say('Nothing broke, stuck or went missing from the books', faults.length === 0, faults.length ? faults.slice(0, 5).map((p) => `${p.who}, ${p.lease}, island ${p.seed}: ${p.fault}`).join('; ') : `${all.length} games, checked every day`);
  const [once, again] = all.filter((p) => p.seed === 77);
  say('A game saved and opened again every day is the same game', once!.sum === again!.sum, `${once!.days} days of it`);

  const gone = of('nobody');
  say('Somebody who isn’t there loses the place, though not at once', gone.every((p) => p.over && p.days > 20), `between ${year(Math.min(...gone.map((p) => yearOf(p.days))))} and ${year(Math.max(...gone.map((p) => yearOf(p.days))))}`);
  say('Money alone keeps a place going, and gets it nowhere', of('allowance').every((p) => !p.over && p.ranks.length === 0), `${middle(of('allowance').map((p) => p.years_.at(-1)?.people ?? 0))} people after six years`);

  for (const [lease, by] of [['peppercorn', 7], ['fair', 8], ['hard', 10]] as const) {
    const n = won(of('bot', lease), by);
    say(`Somebody who can play owns the place ${by < 10 ? `by year ${by}` : 'in nine years'}: ${lease}`, n >= 0.75, `${part(n)}, and half of them by ${year(when(of('bot', lease)))}`);
  }
  say('So does somebody who follows the list, on an easy lease', won(of('steward', 'peppercorn')) >= 0.9, `${part(won(of('steward', 'peppercorn')))}, by ${year(when(of('steward', 'peppercorn')))}`);
  say('And, mostly, on a fair one', won(of('steward', 'fair')) >= 0.75, `${part(won(of('steward', 'fair')))}, by ${year(when(of('steward', 'fair')))}`);
  say('But not often on a hard one', won(of('steward', 'hard')) <= 0.5, `${part(won(of('steward', 'hard')))}, by ${year(when(of('steward', 'hard')))}`);
  for (const who of ['bot', 'steward']) {
    const [easy, fair, hard] = LEASE_LIST.map((l) => when(of(who, l.id))) as [number, number, number];
    say(`A harder lease takes longer (${who})`, easy < fair && hard - fair >= 0.75, `${year(easy)}, ${year(fair)} and ${year(hard)}`);
  }
  say('It’s worth learning to play', when(of('steward', 'fair')) - when(of('bot', 'fair')) >= 0.75, `${year(when(of('bot', 'fair')))} against ${year(when(of('steward', 'fair')))}`);

  const par = when(of('bot', 'fair'));
  const tricks = kind('greedy').map((who) => ({ who, when: when(of(who)), worth: at(of(who), 7, 'worth'), value: at(of(who), 7, 'value') }));
  const quick = tricks.filter((t) => t.when < par - 0.5);
  say('No trick gets there sooner', quick.length === 0, quick.length ? quick.map((t) => `${t.who} ${year(t.when)}`).join(', ') : `the best is ${year(Math.min(...tricks.map((t) => t.when)))}, against ${year(par)}`);
  const best = at(of('bot', 'fair'), 7, 'value');
  const better = tricks.filter((t) => t.value > best * 1.05);
  say('Or leaves a better island', better.length === 0, better.length ? better.map((t) => `${t.who} ${whole(t.value)}`).join(', ') + ` against ${whole(best)}` : `the best is worth ${whole(Math.max(...tricks.map((t) => t.value)))} to the valuer after seven years, against ${whole(best)}`);
  for (const who of ['miser', 'saint']) {
    const t = tricks.find((x) => x.who === who)!;
    say(`A ${who} does worse`, t.when > par + 0.3 && t.value < best * 0.9, `${year(t.when)}, and ${whole(t.value)} to the valuer`);
  }
  const alone = tricks.filter((t) => t.who.startsWith('only '));
  say('Nobody gets far on one trade', alone.every((t) => t.when > par + 0.5), `the best is ${alone.sort((a, b) => a.when - b.when).slice(0, 2).map((t) => `${t.who} ${year(t.when)}`).join(', then ')}`);

  const bots = LEASE_LIST.flatMap((l) => of('bot', l.id));
  const spare = middle(bots.flatMap((p) => p.years_.slice(0, p.won === null ? undefined : Math.floor(p.won / YEAR)).map((y) => y.coin / y.worth)));
  say('There’s something to spend money on, right up to the end', spare < 0.35, `${part(spare)} of what it’s worth is in the treasury, taking one year with another`);
  const stays = bots.filter((p) => p.won !== null).map((p) => (p.bestDay - p.won!) / YEAR);
  // Long enough to put up everything a freeholder may, and no longer.
  say('There’s a time to go', middle(stays) <= 2.5, `it’s worth most ${middle(stays).toFixed(1)} years after it’s won`);
  const used = BUILDING_LIST.filter((b) => b.id !== 'hall' && !bots.some((p) => p.built.includes(b.id)));
  say('Everything there is to build gets built by somebody', used.length === 0, used.length ? `nobody wanted ${used.map((b) => b.name.toLowerCase()).join(', ')}` : `${BUILDING_LIST.length - 1} sorts`);
  const quiet = [1, 2, 3, 4, 5].map((n) => at(bots, n, 'quiet'));
  say('Something comes up most days', quiet.every((n) => n < YEAR / 2), `days in each year when nothing does: ${quiet.map(whole).join(', ')} of ${YEAR}`);
  return verdicts;
}

// ---------------------------------------------------------------------------------------------
// The report
// ---------------------------------------------------------------------------------------------

function table(head: string[], rows: (string | number)[][], md: boolean): string {
  const all = [head, ...rows.map((r) => r.map(String))];
  if (md) return [all[0]!, head.map((_, i) => (i < 2 ? '---' : '---:')), ...all.slice(1)].map((r) => `| ${r.join(' | ')} |`).join('\n');
  const wide = head.map((_, i) => Math.max(...all.map((r) => r[i]!.length)));
  return all.map((r) => r.map((c, i) => (i < 2 ? c.padEnd(wide[i]!) : c.padStart(wide[i]!))).join('  ')).join('\n');
}

function report(all: Played[], md: boolean): string {
  const groups = new Map<string, Played[]>();
  for (const p of all) if (p.seed !== 77) groups.set(`${p.who}|${p.lease}`, [...(groups.get(`${p.who}|${p.lease}`) ?? []), p]);
  const order = Object.keys(PLAYERS);
  const list = [...groups.values()].sort((a, b) => order.indexOf(a[0]!.who) - order.indexOf(b[0]!.who) || LEASE_LIST.findIndex((l) => l.id === a[0]!.lease) - LEASE_LIST.findIndex((l) => l.id === b[0]!.lease));
  const last = (p: Played): Stand | undefined => p.years_.at(-1);
  const rows = list.map((g) => [
    g[0]!.who, g[0]!.lease, g.length,
    ...[1, 2, 3].map((r) => (g.some((p) => p.ranks[r]) ? year(middle(g.flatMap((p) => (p.ranks[r] ? [yearOf(p.ranks[r])] : [])))) : '-')),
    `${g.filter((p) => p.won !== null).length}`, g.some((p) => p.won !== null) ? year(middle(g.flatMap((p) => (p.won === null ? [] : [yearOf(p.won)])))) : '-',
    `${g.filter((p) => p.over).length}`, whole(middle(g.map((p) => last(p)?.people ?? 0))), whole(middle(g.map((p) => last(p)?.worth ?? 0))), whole(middle(g.map((p) => last(p)?.coin ?? 0))), whole(middle(g.map((p) => (p.won === null ? NaN : p.then)).filter(Number.isFinite))),
  ]);
  const lines = [table(['Who', 'Lease', 'Games', 'Village', 'Market', 'Borough', 'Owned', 'By', 'Lost', 'People', 'Worth', 'Marks', 'Valued'], rows, md), ''];
  for (const who of ['bot', 'steward']) {
    const g = all.filter((p) => p.who === who && p.lease === 'fair');
    const years = Array.from({ length: Math.max(...g.map((p) => p.years_.length)) }, (_, i) => g.flatMap((p) => p.years_[i] ?? []));
    lines.push(table([`${who}, fair`, 'Rank', 'People', 'Mood', 'Standing', 'Marks', 'Worth', 'Valued', 'Asked', 'Quiet days'], years.map((y, i) => [
      `Year ${i + 1}`, mean(y.map((x) => x.rank)).toFixed(1), whole(mean(y.map((x) => x.people))), whole(mean(y.map((x) => x.mood))), whole(mean(y.map((x) => x.standing))),
      whole(mean(y.map((x) => x.coin))), whole(mean(y.map((x) => x.worth))), whole(mean(y.map((x) => x.value))), whole(mean(y.map((x) => x.asked))), whole(mean(y.map((x) => x.quiet))),
    ]), md), '');
    const waits: Record<string, number> = {};
    for (const p of g) for (const [k, n] of Object.entries(p.waits)) waits[k] = (waits[k] ?? 0) + n / g.length;
    const said = Object.entries(waits).sort().map(([k, n]) => `${CHARTERS[Number(k[0])]!.name.split(' ')[0]!.toLowerCase()}, ${k.slice(2)}: ${Math.round(n)}`);
    lines.push(`Days spent short of only one thing (${who}, fair): ${said.join('; ') || 'none'}.`, '');
  }
  return lines.join('\n');
}

// ---------------------------------------------------------------------------------------------

if (process.env.SOAK === 'player') {
  process.on('message', (job: Job) => process.send!(playOne(job)));
} else {
  const md = process.argv.includes('--md');
  const islands = Math.max(1, Number(process.argv.slice(2).find((x) => /^\d+$/.test(x)) ?? 4));
  const from = performance.now();
  const all = await playAll(jobs(islands));
  const verdicts = judge(all);
  console.log(report(all, md));
  console.log(md ? '| | Verdict | |\n| --- | --- | --- |' : 'Verdict');
  for (const v of verdicts) console.log(md ? `| ${v.ok ? 'Yes' : '**No**'} | ${v.says} | ${v.why} |` : `  ${v.ok ? 'yes' : 'NO '}  ${v.says}: ${v.why}.`);
  const hours = all.reduce((n, p) => n + p.days * B.HOURS, 0);
  const busy = all.reduce((n, p) => n + p.ms, 0);
  console.log(`\n${all.length} games, ${whole(hours)} hours of them, in ${Math.round((performance.now() - from) / 1000)} s (${(busy / hours).toFixed(2)} ms an hour with everything checked).`);
  if (verdicts.some((v) => !v.ok)) process.exitCode = 1;
}
