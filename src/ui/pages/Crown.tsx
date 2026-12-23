/** Letters from people who matter, what you've promised them, and what the Crown will let you be. */
import type { ComponentChildren } from 'preact';
import { setUi, ui } from '../../app/store';
import { B, CHARTERS, GOODS, LEASES, PATRONS, type PatronId } from '../../data';
import { PATRON_ART } from '../../render/art/cast';
import { Good } from '../../render/art/goods';
import { Seal } from '../../render/art/Seal';
import { CharterPicture } from '../../render/charters';
import {
  an, buyCost, canGive, canPetition, charterFee, daysLeft, dues, giftPrice, inDays, letter, lower, netWorth, num, offers, plural, saleValue, seasonNo, signed, space, the,
  type Contract, type Line, type Sim,
} from '../../sim';
import { Bust, Card, Meter, Seg, Stat } from '../bits';
import { act } from '../control';
import { Icon } from '../Icon';
import { cents, marks, whole } from '../say';
import { Sum, Tip } from '../Tip';

const BAND: Record<PatronId, string> = { exchequer: '#c3b3e6', castellan: '#b9c0c4', abbess: '#a9d3bb', baron: '#e8b0a4', harbour: '#9cc8d6' };
const LAST = CHARTERS.length - 1;

// ---------------------------------------------------------------------------------------------
// Contracts
// ---------------------------------------------------------------------------------------------

/** Who's writing, and what about. */
const Says = ({ c }: { c: Contract }) => (
  <div class="says">
    <Bust art={PATRON_ART[c.patron]} size={82} tint={BAND[c.patron]} />
    <blockquote>{letter(c)}</blockquote>
    <Seal patron={c.patron} size={58} />
  </div>
);

/** Whether it can be done from what's in the stores and what's being made. */
function chances(sim: Sim, c: Contract): string {
  const { stock, pace } = sim.s;
  const have = Math.floor(stock[c.good]);
  const spare = pace[c.good].made - pace[c.good].used;
  if (have >= c.qty) return `You have ${num(have)} in the stores already.`;
  const on = `You have ${have < 1 ? 'none' : num(have)} in the stores`;
  if (spare < 0.05) return `${on}, and aren’t putting any by.`;
  return `${on}, and at this rate you’d have the lot in ${plural(Math.ceil((c.qty - have) / spare), 'day')}.`;
}

function Offer({ sim, c }: { sim: Sim; c: Contract }) {
  const name = lower(GOODS[c.good].name);
  return (
    <Card title={PATRONS[c.patron].name} band={BAND[c.patron]} aside={`${inDays(sim, c.until)} to answer`} class="letter">
      <Says c={c} />
      <div class="figures">
        <Tip class="stat" tip={`${num(c.qty)} ${name}, in as many deliveries as you like.`}>
          <Good id={c.good} size={34} />
          <span>
            <b>{num(c.qty)}</b>
            <small>{name}</small>
          </span>
        </Tip>
        <Stat badge="coin" name="marks" tip={`At your own market ${num(c.qty)} ${name} would fetch ${whole(saleValue(sim, 'home', c.good, c.qty))} marks today, and the price would be ${cents(GOODS[c.good].price)} each on an ordinary day.`}>
          {num(c.reward)}
        </Stat>
        <Stat badge="medal" name="standing" tip="What the Crown will think of you for doing it. Charters need standing.">
          +{num(c.standing)}
        </Stat>
        <Stat badge="letter" name="to do it" tip="From the day you sign.">
          {plural(c.days, 'day')}
        </Stat>
      </div>
      <p class="soft">
        {chances(sim, c)} A broken contract costs {marks(c.penalty)} and {B.BROKEN} standing.
      </p>
      <div class="loading">
        <button type="button" class="btn btn-gold" onClick={() => act({ t: 'sign', id: c.id })}>
          Sign it
        </button>
        <button type="button" class="btn btn-plain" onClick={() => act({ t: 'decline', id: c.id })}>
          Decline
        </button>
      </div>
    </Card>
  );
}

function Due({ sim, c }: { sim: Sim; c: Contract }) {
  const name = lower(GOODS[c.good].name);
  const left = c.qty - c.done;
  const have = Math.floor(sim.s.stock[c.good]);
  const some = Math.min(left, have);
  const short = left - some;
  const days = daysLeft(sim, c.until);
  const buy = short > 0 && canGive(sim, 'home', c.good) >= short && space(sim, c.good) >= short ? buyCost(sim, 'home', c.good, short) : 0;
  return (
    <Card title={PATRONS[c.patron].name} band={BAND[c.patron]} aside={<span class={days <= 5 ? 'wont' : ''}>{plural(days, 'day')} left</span>} class="letter">
      <Says c={c} />
      <div class="sent">
        <Good id={c.good} size={30} />
        <div>
          <b>
            {num(c.done)} of {num(c.qty)} {name} sent
          </b>
          <Meter value={c.done} max={c.qty} label={`${GOODS[c.good].name} sent to ${the(PATRONS[c.patron].name)}`} />
        </div>
      </div>
      <div class="pay">
        <button type="button" class={`ticket ${some >= 1 ? 'can' : ''}`} onClick={() => act({ t: 'deliver', id: c.id, qty: left })}>
          <b>{some >= 1 ? `Send ${num(some)}` : 'Nothing to send'}</b>
          {some === left && (
            <span class="amount">
              <i class="coin" aria-hidden="true" />+{num(c.reward)}
              <span class="sr"> marks</span>
            </span>
          )}
        </button>
        <small>
          They pay <Tip tip={`And ${c.standing} standing. A late one costs you ${marks(c.penalty)} and ${B.BROKEN} standing.`}>{marks(c.reward)}</Tip> when it’s all there.{' '}
          {short > 0 && `You’re ${num(short)} short. `}
          {buy > 0 && (
            <button type="button" class="link" onClick={() => act({ t: 'buy', good: c.good, qty: short })}>
              Buy {short === 1 ? 'it' : 'them'} for {marks(buy)}
            </button>
          )}
        </small>
      </div>
    </Card>
  );
}

function Contracts({ sim }: { sim: Sim }) {
  const due = signed(sim).sort((x, y) => x.until - y.until);
  const open = offers(sim).sort((x, y) => x.until - y.until);
  return (
    <>
      {due.map((c) => (
        <Due key={c.id} sim={sim} c={c} />
      ))}
      {open.length > 0 && due.length > 0 && <h3 class="between">Letters to answer</h3>}
      {open.map((c) => (
        <Offer key={c.id} sim={sim} c={c} />
      ))}
      {due.length + open.length === 0 && (
        <Card title="Nothing in the post" badge="letter">
          <p>Nobody important needs anything today. It won’t last. The next letter is due in {inDays(sim, sim.s.nextOffer)} or so.</p>
        </Card>
      )}
      <Favour sim={sim} />
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// What the Crown thinks of you
// ---------------------------------------------------------------------------------------------

function Favour({ sim }: { sim: Sim }) {
  const { standing, rank, coin } = sim.s;
  const next = CHARTERS[rank + 1];
  const lines: Line[] = [];
  const owed = dues(sim, lines);
  const price = giftPrice(sim);
  const left = Math.ceil(((seasonNo(sim.s.tick) + 1) * B.DAYS * B.HOURS - sim.s.tick) / B.HOURS);
  return (
    <Card title="The Crown" badge="crown">
      <div class="figures">
        <Stat
          badge="medal"
          name="standing, of 100"
          tip={`Contracts bring ${B.KEPT.min} to ${B.KEPT.max}, and dues paid in full bring ${B.DUES_STANDING} a season. A broken contract costs ${B.BROKEN}, and a loan gone bad costs ${B.DEFAULT_STANDING}.`}
        >
          {num(Math.floor(standing))}
        </Stat>
        {rank < LAST && (
          <Stat badge="coin" name={`dues, in ${plural(left, 'day')}`} tip={() => <Sum title="Dues at the end of the season" lines={lines} total={marks(owed)} note="They take it whether it’s there or not. If it isn’t, you’re overdrawn, and they notice." />}>
            {num(owed)}
          </Stat>
        )}
      </div>
      <Meter value={standing} label="Standing with the Crown" />
      <p class="soft">
        {next ? (standing >= next.standing ? `That’s enough for ${an(lower(next.name))}.` : `The ${lower(next.name)} takes ${num(next.standing)}.`) : 'You own the place. It’s only manners now.'}
      </p>
      <div class="pay">
        <button type="button" class={`ticket ${coin >= price && standing < 100 ? 'can' : ''}`} onClick={() => act({ t: 'gift' })}>
          <span class="amount">
            <i class="coin" aria-hidden="true" />
            {num(price)}
            <span class="sr"> marks</span>
          </span>
          <b>Send a gift</b>
        </button>
        <small>
          {B.GIFT_STANDING} standing, by way of something tasteful. Each one has to be <Tip tip={`The next would cost ${marks(Math.round((price * B.GIFT_GROWTH) / 5) * 5)}.`}>dearer than the last</Tip>.
        </small>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------
// Charters
// ---------------------------------------------------------------------------------------------

const Needs = ({ ok, children, has, value, max }: { ok: boolean; children: ComponentChildren; has: string; value: number; max: number }) => (
  <li class={ok ? 'ok' : ''}>
    <Icon name={ok ? 'check' : 'box'} size={15} />
    <span>
      <b>{children}</b>
      <Meter value={value} max={max} label={has} />
      <small>
        {has}
        <span class="sr">{ok ? ', which will do' : ', which won’t do'}</span>
      </small>
    </span>
  </li>
);

/** The next one: what it takes, what it's for, and who to make the cheque out to. */
function Next({ sim }: { sim: Sim }) {
  const { rank, settlers, standing, coin, lease } = sim.s;
  const c = CHARTERS[rank + 1]!;
  const fee = charterFee(sim, rank + 1);
  const can = canPetition(sim);
  return (
    <Card title={c.name} badge="crown" aside="Next" class="charter">
      <div class="charter-top">
        <CharterPicture rank={rank + 1} />
        <p>{c.text}</p>
      </div>
      <ul class="needs">
        <Needs ok={settlers.length >= c.settlers} value={settlers.length} max={c.settlers} has={`You have ${num(settlers.length)}`}>
          {num(c.settlers)} settlers
        </Needs>
        {c.standing > 0 && (
          <Needs ok={standing >= c.standing} value={standing} max={c.standing} has={`You have ${num(Math.floor(standing))}`}>
            {num(c.standing)} standing
          </Needs>
        )}
        <Needs ok={coin >= fee} value={coin} max={fee} has={`You have ${whole(coin)}`}>
          {marks(fee)}
        </Needs>
      </ul>
      <h4>What it’s good for</h4>
      <ul class="grants">
        {c.gives.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <div class="pay">
        <button type="button" class={`ticket ${can.ok ? 'can' : ''}`} onClick={() => act({ t: 'charter' })}>
          <span class="amount">
            <i class="coin" aria-hidden="true" />
            {num(fee)}
            <span class="sr"> marks</span>
          </span>
          <b>Petition the Crown</b>
        </button>
        <small class={can.ok ? '' : 'wont'}>{can.ok ? (LEASES[lease].fees === 1 ? 'They’ve got the wax warm.' : `They’ve got the wax warm. That’s the price on ${an(lower(LEASES[lease].name))}.`) : can.why}</small>
      </div>
    </Card>
  );
}

const Rung = ({ sim, rank, held }: { sim: Sim; rank: number; held: boolean }) => {
  const c = CHARTERS[rank]!;
  return (
    <li class={held ? 'held' : ''}>
      <span class="parchment">
        <CharterPicture rank={rank} />
        {held && (
          <span class="stamp">
            <Icon name="check" size={12} /> Yours
          </span>
        )}
      </span>
      <span>
        <b>{c.name}</b>
        <small>{held ? (rank === 0 ? LEASES[sim.s.lease].text : c.text) : `${num(c.settlers)} settlers, ${num(c.standing)} standing and ${marks(charterFee(sim, rank))}. ${c.gives.join('. ')}.`}</small>
      </span>
    </li>
  );
};

function Charters({ sim }: { sim: Sim }) {
  const { rank, won } = sim.s;
  const lines: Line[] = [];
  const worth = netWorth(sim, lines);
  const all = CHARTERS.map((_, i) => i);
  return (
    <>
      {rank < LAST && <Next sim={sim} />}
      {rank < LAST - 1 && (
        <Card title="After that" badge="goal">
          <ul class="rungs">
            {all.slice(rank + 2).map((i) => (
              <Rung key={i} sim={sim} rank={i} held={false} />
            ))}
          </ul>
        </Card>
      )}
      <Card title="In the drawer" badge="gate" aside={rank === LAST ? 'The lot' : undefined}>
        <ul class="rungs">
          {all.slice(0, rank + 1).reverse().map((i) => (
            <Rung key={i} sim={sim} rank={i} held />
          ))}
        </ul>
      </Card>
      <Card title="Merchant Prince" badge="coin" aside={won?.how === 'prince' ? 'You are one' : undefined}>
        <p>The other way to win is to be worth so much that it stops mattering who owns the island.</p>
        <div class="figures">
          <Stat name={`of ${num(B.PRINCE)} marks`} tip={() => <Sum title="What you’re worth" lines={lines} total={marks(worth)} />}>
            {whole(worth)}
          </Stat>
        </div>
        <Meter value={worth} max={B.PRINCE} label="On the way to Merchant Prince" />
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------------------------

/** Whichever of them is most pressing. */
export function news(sim: Sim): string {
  const first = signed(sim).sort((x, y) => x.until - y.until)[0];
  if (first) return `${num(first.qty - first.done)} ${lower(GOODS[first.good].name)} for ${the(PATRONS[first.patron].name)}, ${inDays(sim, first.until)} left`;
  const n = offers(sim).length;
  if (n > 0) return `${plural(n, 'letter')} to answer`;
  return canPetition(sim).ok ? 'They’d see you about a charter' : `${num(Math.floor(sim.s.standing))} standing out of 100`;
}

export function Crown({ sim }: { sim: Sim }) {
  return (
    <>
      <Seg
        label="Show"
        options={[
          { id: 'contracts', name: 'Contracts', dot: ui.crown !== 'contracts' && signed(sim).some((c) => daysLeft(sim, c.until) <= 5) },
          { id: 'charters', name: 'Charters', dot: ui.crown !== 'charters' && canPetition(sim).ok },
        ]}
        value={ui.crown}
        set={(crown) => setUi({ crown })}
      />
      {ui.crown === 'charters' ? <Charters sim={sim} /> : <Contracts sim={sim} />}
    </>
  );
}
