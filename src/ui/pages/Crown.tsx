/** Letters from people who matter, what you've promised them, and what the Crown will let you be. */
import type { ComponentChildren } from 'preact';
import { setUi, ui } from '../../app/store';
import { B, BUILDINGS, CHARTERS, CLAUSES, GOODS, HEIRLOOMS, LEASES, LIBERTIES, PATRONS, PATRON_LIST, TRAITS, type PatronDef } from '../../data';
import { Badge } from '../../render/art/Badge';
import { PATRON_ART } from '../../render/art/cast';
import { Heirloom } from '../../render/art/heirlooms';
import { CharterPicture } from '../../render/charters';
import {
  an, buyCost, canGive, canPetition, charterFee, daysLeft, dues, friendly, giftPrice, greatWork, inDays, inFull, inOtherWords, isGreat, letter, listed, lower, netWorth, num,
  offers, owed, percent, plural, saleValue, seasonNo, sentence, signed, space, stageOf, the, valuation,
  type Contract, type Line, type Sim,
} from '../../sim';
import { Away, Bust, Fact, Fold, Marks, Meter, Part, Press, Seg } from '../bits';
import { act, handOver } from '../control';
import { Icon } from '../Icon';
import { cents, marks, raise, tenth, whole } from '../say';
import { Sum, Tip } from '../Tip';

const LAST = CHARTERS.length - 1;
/** What people call one in passing: "a royal charter". */
const plainly = (c: { name: string }): string => c.name.toLowerCase();

// ---------------------------------------------------------------------------------------------
// Contracts
// ---------------------------------------------------------------------------------------------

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

/** Who else will hear about it. */
const gossip = ({ rival }: PatronDef): string => (rival ? ` ${PATRONS[rival].name} won’t like it.` : '');

/** One that's waiting for an answer. */
function Offer({ sim, c }: { sim: Sim; c: Contract }) {
  const name = lower(GOODS[c.good].name);
  return (
    <>
      <blockquote>{letter(c)}</blockquote>
      <dl class="facts">
        <Fact name="Wanted" tip={`In as many deliveries as you like.`}>
          {num(c.qty)} {name}
        </Fact>
        <Fact name="Pays" tip={`At your own market ${num(c.qty)} ${name} would fetch ${whole(saleValue(sim, 'home', c.good, c.qty))} marks today, and the price would be ${cents(GOODS[c.good].price)} each on an ordinary day.`}>
          {marks(c.reward)}
        </Fact>
        <Fact name="Time to do it" tip="From the day you sign.">
          {plural(c.days, 'day')}
        </Fact>
        <Fact name="Standing" tip={`What the Crown will think of you for doing it. Charters need standing. Breaking it costs ${marks(c.penalty)} and ${B.BROKEN} standing.`}>
          +{num(c.standing)}
        </Fact>
      </dl>
      <p class="soft">
        {chances(sim, c)}
        {gossip(PATRONS[c.patron])}
      </p>
      <div class="buttons">
        <button type="button" class="btn btn-main" onClick={() => act({ t: 'sign', id: c.id })}>
          Sign it
        </button>
        <button type="button" class="btn btn-plain" onClick={() => act({ t: 'decline', id: c.id })}>
          Decline
        </button>
      </div>
    </>
  );
}

/** One you've signed. */
function Due({ sim, c }: { sim: Sim; c: Contract }) {
  const name = lower(GOODS[c.good].name);
  const left = c.qty - c.done;
  const some = Math.min(left, Math.floor(sim.s.stock[c.good]));
  const short = left - some;
  const buy = short > 0 && canGive(sim, 'home', c.good) >= short && space(sim, c.good) >= short ? buyCost(sim, 'home', c.good, short) : 0;
  return (
    <>
      <blockquote>{letter(c)}</blockquote>
      <Meter value={c.done} max={c.qty} label={`${GOODS[c.good].name} sent to ${the(PATRONS[c.patron].name)}`} />
      <p>
        They pay <Tip tip={`And ${c.standing} standing. A late one costs you ${marks(c.penalty)} and ${B.BROKEN} standing.`}>{marks(c.reward)}</Tip> when it’s all there.{' '}
        {short > 0 && `You’re ${num(short)} ${name} short. `}
        {buy > 0 && (
          <button type="button" class="link" onClick={() => act({ t: 'buy', good: c.good, qty: short })}>
            Buy {short === 1 ? 'it' : 'them'} for {marks(buy)}
          </button>
        )}
      </p>
      <Press main can={some >= 1} sum={some === left && <Marks>+{num(c.reward)}</Marks>} go={() => act({ t: 'deliver', id: c.id, qty: left })}>
        {some >= 1 ? `Send ${num(some)}` : 'Nothing to send'}
      </Press>
    </>
  );
}

function Contracts({ sim }: { sim: Sim }) {
  const soonest = (x: Contract, y: Contract): number => x.until - y.until;
  const due = signed(sim).sort(soonest);
  const list = [...due, ...offers(sim).sort(soonest)];
  // The most pressing is open, until you open another.
  const open = list.some((c) => c.id === ui.letter) || ui.letter === 'none' ? ui.letter : list[0]?.id;
  return (
    <>
      {list.length === 0 && <p class="said">Nothing in the post. Nobody important needs anything today, and it won’t last. The next letter is due in {inDays(sim, sim.s.nextOffer)} or so.</p>}
      <ul class="list">
        {list.map((c) => {
          const name = lower(GOODS[c.good].name);
          const mine = due.includes(c);
          const days = daysLeft(sim, c.until);
          return (
            <Fold
              key={c.id}
              class="letter"
              open={open === c.id}
              flip={() => setUi({ letter: open === c.id ? 'none' : c.id })}
              picture={<Bust art={PATRON_ART[c.patron]} size={48} />}
              name={PATRONS[c.patron].name}
              under={mine ? `${num(c.done)} of ${num(c.qty)} ${name} sent` : `Wants ${num(c.qty)} ${name}`}
              end={<small class={mine && days <= 5 ? 'wont' : ''}>{mine ? `${plural(days, 'day')} left` : `${plural(days, 'day')} to answer`}</small>}
            >
              {mine ? <Due sim={sim} c={c} /> : <Offer sim={sim} c={c} />}
            </Fold>
          );
        })}
      </ul>
      <Standing sim={sim} />
      <Patrons sim={sim} />
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// What the Crown thinks of you
// ---------------------------------------------------------------------------------------------

function Standing({ sim }: { sim: Sim }) {
  const { standing, rank, coin } = sim.s;
  const next = CHARTERS[rank + 1];
  const lines: Line[] = [];
  const bill = dues(sim, lines);
  const price = giftPrice(sim);
  const left = Math.ceil(((seasonNo(sim.s.tick) + 1) * B.DAYS * B.HOURS - sim.s.tick) / B.HOURS);
  return (
    <Part title="Standing">
      <p>
        You have{' '}
        <Tip
          tip={`Contracts bring the most, and dues paid in full bring ${B.DUES_STANDING} a season. A broken contract costs ${B.BROKEN}, and a loan gone bad costs ${B.DEFAULT_STANDING}. It’s a court with a lot going on, so they forget ${percent(B.FADE)} of it every season.`}
        >
          {num(Math.floor(standing))} out of 100
        </Tip>
        . {next ? (standing >= next.standing ? `That’s enough for ${an(plainly(next))}.` : `The ${plainly(next)} takes ${num(next.standing)}.`) : 'You own the place, so it’s only manners now.'}
      </p>
      {rank < LAST && (
        <p>
          The Crown takes{' '}
          <Tip tip={() => <Sum title="Dues at the end of the season" lines={lines} total={marks(bill)} note="They take it whether it’s there or not. If it isn’t, you’re overdrawn, and they notice." />}>{marks(bill)} in dues</Tip> in{' '}
          {plural(left, 'day')}.
        </p>
      )}
      <Press can={coin >= price && standing < 100} sum={<Marks>{num(price)}</Marks>} go={() => act({ t: 'gift' })}>
        Send a gift
      </Press>
      <p class="soft">
        It’s worth {B.GIFT_STANDING} standing. Each one has to be <Tip tip={`The next would cost ${marks(Math.round((price * B.GIFT_GROWTH) / 5) * 5)}. Leave it for a season, and they’ll have forgotten one.`}>dearer than the last</Tip>.
      </p>
    </Part>
  );
}

/** What somebody's contracts pay and what they count for at court, against anybody else's. */
function manner({ pays, counts }: PatronDef): string {
  const by = (n: number): string => `${percent(Math.abs(n - 1))} ${n > 1 ? 'more' : 'less'}`;
  return pays === 1 && counts === 1 ? 'Their contracts pay what you’d expect, and bring what you’d expect.' : `Their contracts pay ${by(pays)} than most, and bring ${by(counts)} standing.`;
}

/** What a patron thinks of you, in a word or two. */
const regard = (n: number): string => (n >= B.FAVOUR.friend ? 'Thinks well of you' : n >= 3 ? 'Warming to you' : n >= 1 ? 'Knows your name' : 'Doesn’t care for you');

/** The five who write, and what each of them does for a friend. */
const Patrons = ({ sim }: { sim: Sim }) => {
  const friends = PATRON_LIST.filter((p) => friendly(sim, p.id));
  const { FAVOUR } = B;
  return (
    <Part title="Patrons">
      <p>
        {friends.length === 0 ? 'Nobody at court would call you a friend yet.' : `${listed(friends.map((p, i) => (i === 0 ? p.name : lower(p.name))))} ${friends.length === 1 ? 'thinks' : 'think'} well of you.`} Keep somebody’s contracts and they’ll do you{' '}
        <Tip tip={`Favour runs from 0 to ${FAVOUR.most}. A contract kept is worth ${FAVOUR.kept}, and costs you ${FAVOUR.rival} with their rival. Breaking one costs ${FAVOUR.broken}. They forget ${tenth(FAVOUR.fade * 4)} a year, and write more often to people they like. From ${FAVOUR.friend} up, they’re a friend.`}>favours</Tip>.
      </p>
      <ul class="list">
        {PATRON_LIST.map((p) => {
          const n = sim.s.favour[p.id];
          return (
            <Fold
              key={p.id}
              open={ui.patron === p.id}
              flip={() => setUi({ patron: ui.patron === p.id ? null : p.id })}
              picture={<Bust art={PATRON_ART[p.id]} size={44} />}
              name={p.name}
              under={regard(n)}
              end={<Meter value={n} max={FAVOUR.most} label={`Favour with ${the(p.name)}`} />}
            >
              <p>
                {friendly(sim, p.id) ? `“${p.thanks}”` : `${tenth(n)} out of ${FAVOUR.most}. From ${FAVOUR.friend}, you’d have a friend.`} {manner(p)}
                {p.rival && ` Whatever you do for them, ${the(PATRONS[p.rival].name)} takes personally.`}
              </p>
              <dl class="facts">
                <Fact name={friendly(sim, p.id) ? 'Does for you' : 'Does for a friend'} long>
                  {sentence(p.boon)}
                </Fact>
              </dl>
            </Fold>
          );
        })}
      </ul>
    </Part>
  );
};

// ---------------------------------------------------------------------------------------------
// Charters
// ---------------------------------------------------------------------------------------------

const Need = ({ ok, children, has }: { ok: boolean; children: ComponentChildren; has: string }) => (
  <li class={ok ? 'ok' : ''}>
    <Icon name={ok ? 'check' : 'box'} size={16} />
    <b>{children}</b>
    <small>
      {has}
      <span class="sr">{ok ? ', which will do' : ', which won’t do'}</span>
    </small>
  </li>
);

/** How the great work's coming on, in a few words. */
function monument(sim: Sim): string {
  const b = greatWork(sim);
  if (!b) return 'You haven’t begun one';
  return `Your ${lower(BUILDINGS[b.what].name)} is ${b.level > 0 && !stageOf(b) ? 'finished' : 'going up'}`;
}

/** The next one: what it takes, what it's for, and who to make the cheque out to. */
function Next({ sim }: { sim: Sim }) {
  const { rank, settlers, standing, coin, lease } = sim.s;
  const c = CHARTERS[rank + 1]!;
  const fee = charterFee(sim, rank + 1);
  const can = canPetition(sim);
  const more = raise(rank + 1);
  return (
    <section class="charter" aria-label={c.name}>
      <CharterPicture rank={rank + 1} />
      <h3>{c.name}</h3>
      <p>{c.text}</p>
      <ul class="needs">
        <Need ok={settlers.length >= c.settlers} has={`You have ${num(settlers.length)}`}>
          {num(c.settlers)} settlers
        </Need>
        {c.standing > 0 && (
          <Need ok={standing >= c.standing} has={`You have ${num(Math.floor(standing))}`}>
            {num(c.standing)} standing
          </Need>
        )}
        {c.great && (
          <Need ok={isGreat(sim)} has={monument(sim)}>
            A great work
          </Need>
        )}
        <Need ok={coin >= fee} has={`You have ${whole(coin)}`}>
          {marks(fee)}
        </Need>
      </ul>
      <p>
        It brings {listed(c.gives.map((x) => x[0]!.toLowerCase() + x.slice(1)))}.{more && ` It’s a better address, so ${more}.`}
      </p>
      <Press main can={can.ok} sum={<Marks>{num(fee)}</Marks>} go={() => act({ t: 'charter' })}>
        Petition the Crown
      </Press>
      <p class="soft">{can.ok ? (LEASES[lease].fees === 1 ? 'They’ve got the wax warm.' : `They’ve got the wax warm. That’s the price on ${an(lower(LEASES[lease].name))}.`) : can.why}</p>
    </section>
  );
}

/** The rights you've claimed, and the one you haven't got round to. */
const Liberties = ({ sim }: { sim: Sim }) => {
  const due = owed(sim);
  const { liberties } = sim.s;
  if (due === null && liberties.length === 0) return null;
  return (
    <Part title="Liberties">
      <ul class="list rights">
        {liberties.map((id) => (
          <li key={id}>
            <Badge name="key" size={26} />
            <Tip tip={`${LIBERTIES[id].text} It came with the ${lower(CHARTERS[LIBERTIES[id].rank]!.name)}.`}>
              <b>{LIBERTIES[id].name}</b>
              <small>{sentence(LIBERTIES[id].effects)}</small>
            </Tip>
          </li>
        ))}
      </ul>
      {due !== null && (
        <Press main can go={() => setUi({ modal: 'liberty' })}>
          Claim one with your {lower(CHARTERS[due]!.name)}
        </Press>
      )}
    </Part>
  );
};

/** Once it's yours, it's yours to give away. */
function Keys({ sim }: { sim: Sim }) {
  const { won, name } = sim.s;
  const lines: Line[] = [];
  const value = valuation(sim, lines);
  return (
    <Part title="The keys">
      <p>
        {won!.how === 'prince' ? 'You’re a Merchant Prince' : 'The island’s yours'}, and you can stay as long as you like. If you handed it over today, the Crown’s valuer would say{' '}
        <Tip tip={() => <Sum title="The valuation" lines={lines} total={num(value)} note={`That’s ${inOtherWords(value)}.`} />}>{num(value)}</Tip>.
      </p>
      <Press can go={() => handOver(name, () => act({ t: 'retire' }))}>
        Hand over the keys
      </Press>
    </Part>
  );
}

/** What you signed: the lease, what the island's known for, any small print, and whatever was on the boat. */
const Terms = ({ sim }: { sim: Sim }) => {
  const { lease, trait, clauses, heirloom } = sim.s;
  return (
    <Away name="What you signed">
      {() => (
        <ul class="list rights">
          <li>
            <Badge name="letter" size={40} />
            <span>
              <b>{LEASES[lease].name}</b>
              <small>{LEASES[lease].text}</small>
            </span>
          </li>
          {trait && (
            <li>
              <Badge name="map" size={40} />
              <Tip tip={TRAITS[trait].text}>
                <b>{TRAITS[trait].name}</b>
                <small>{sentence(TRAITS[trait].effects)}</small>
              </Tip>
            </li>
          )}
          {clauses.map((id) => (
            <li key={id}>
              <Badge name="trouble" size={40} />
              <Tip tip={CLAUSES[id].text}>
                <b>{CLAUSES[id].name}</b>
                <small>{inFull(CLAUSES[id])}</small>
              </Tip>
            </li>
          ))}
          {heirloom && (
            <li>
              <Heirloom id={heirloom} size={40} />
              <Tip tip={HEIRLOOMS[heirloom].text}>
                <b>{HEIRLOOMS[heirloom].name}</b>
                <small>{inFull(HEIRLOOMS[heirloom])}</small>
              </Tip>
            </li>
          )}
        </ul>
      )}
    </Away>
  );
};

function Charters({ sim }: { sim: Sim }) {
  const { rank, won } = sim.s;
  const lines: Line[] = [];
  const worth = netWorth(sim, lines);
  const later = CHARTERS.map((c, i) => ({ ...c, i })).slice(rank + 2);
  return (
    <>
      {won && <Keys sim={sim} />}
      {rank < LAST && <Next sim={sim} />}
      {later.length > 0 && (
        <Away name={<>After that, {listed(later.map((c) => an(plainly(c))))}</>}>
          {() => (
            <ul class="list rungs">
              {later.map((c) => (
                <li key={c.i}>
                  <CharterPicture rank={c.i} />
                  <span>
                    <b>{c.name}</b>
                    <small>
                      {num(c.settlers)} settlers, {num(c.standing)} standing and {marks(charterFee(sim, c.i))}. {c.gives.join('. ')}.
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Away>
      )}
      <Liberties sim={sim} />
      {!won && (
        <Part title="Merchant Prince">
          <p>
            The other way to win is to be worth {marks(B.PRINCE)}, when it stops mattering who owns the island. You’re worth{' '}
            <Tip tip={() => <Sum title="What you’re worth" lines={lines} total={marks(worth)} />}>{whole(worth)}</Tip>.
          </p>
          <Meter value={worth} max={B.PRINCE} label="On the way to Merchant Prince" />
        </Part>
      )}
      <Terms sim={sim} />
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------------------------

export function Crown({ sim }: { sim: Sim }) {
  return (
    <>
      <Seg
        label="Show"
        options={[
          { id: 'contracts', name: 'Contracts', dot: ui.crown !== 'contracts' && signed(sim).some((c) => daysLeft(sim, c.until) <= 5) },
          { id: 'charters', name: 'Charters', dot: ui.crown !== 'charters' && (canPetition(sim).ok || owed(sim) !== null) },
        ]}
        value={ui.crown}
        set={(crown) => setUi({ crown })}
      />
      {ui.crown === 'charters' ? <Charters sim={sim} /> : <Contracts sim={sim} />}
    </>
  );
}
