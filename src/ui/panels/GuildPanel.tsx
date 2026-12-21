import { B, contractDef, heroDef, zoneAt } from '../../data';
import { game } from '../../app/game';
import { setUi } from '../../app/store';
import { contractProgress, contractSlots, contractText } from '../../sim/contracts';
import { isLegend, legendTitle, visitGain } from '../../sim/legend';
import { deedsFor, whyNotSellUp } from '../../sim/prestige';
import { commonTopic } from '../../sim/reviews';
import { Bar, Buy, Section, Sprite, Stamp, Stars } from '../bits';
import { act } from '../control';
import { clock, gold, num } from '../hooks';
import { Tip, linesOf } from '../Tip';

function Kevin() {
  const sim = game.sim!;
  const run = sim.s.run;
  const l = run.legend;
  const legend = isLegend(l);
  const next = Math.max(0, (l.next - sim.s.tick) / B.TPS);
  const floors = run.floors.length;
  const depth = Math.min(1, l.best / floors);
  return (
    <div class="kevin card">
      <Sprite id="hero.legend" size={72} />
      <div class="card-body">
        <div class="card-title">{legendTitle(l)}</div>
        <div class="card-text small">
          Level {l.level} · {l.visits} visits · knocked out {l.kos} times
        </div>
        <Tip
          tag="div"
          body={() => ({
            title: 'Becoming a Legend',
            text: `At level ${B.legendTitle} he counts as a Legend. Once a Legend clears your deepest floor, he evicts you.`,
            lines: linesOf((ls) => visitGain(sim, ls)),
          })}
        >
          <Bar value={l.level} max={B.legendTitle} kind={legend ? 'bad' : 'fame'} label={legend ? 'A Legend' : `Level ${l.level} of ${B.legendTitle}`} />
        </Tip>
        <Tip tag="div" body={() => ({ title: 'Best depth', text: 'How far he has got on his best visit. When this reaches your deepest floor as a Legend, the run is over.' })}>
          <Bar value={depth} max={1} kind={depth > 0.8 ? 'warn' : 'info'} label={`Best: ${zoneAt(Math.min(floors - 1, Math.floor(l.best)) || 0).code}, ${Math.round(depth * 100)}% of the way down`} />
        </Tip>
        <div class="card-meta">
          {l.here ? <Stamp kind="warn">In the dungeon now</Stamp> : <span>Next visit in about {clock(next)}</span>}
        </div>
        <div class="row-actions">
          <Buy small kind="plain" costLabel={`${B.holidayFavours} favours`} why={run.favours < B.holidayFavours ? `That costs ${B.holidayFavours} Favours.` : l.here ? 'He’s already here.' : ''} onClick={() => act({ do: 'holiday' })}>
            Send him on holiday
          </Buy>
          <SellUp />
        </div>
      </div>
    </div>
  );
}

function SellUp() {
  const sim = game.sim!;
  const why = whyNotSellUp(sim);
  const deeds = deedsFor(sim, false);
  return (
    <Tip body={() => ({ title: 'Selling up', text: why || 'End this run now and take the Deeds. Kevin pays 25% more, if you can wait for him.', lines: why ? [] : linesOf((l) => deedsFor(sim, false, l)) })}>
      <Buy
        small
        kind="danger"
        why={why}
        costLabel={`${num(deeds)} Deeds`}
        onClick={() =>
          setUi({
            confirm: {
              title: 'Sell up now?',
              text: `You hand over the keys for ${num(deeds)} Deeds. Gold, fame, rooms and tenants stay with the building.`,
              yes: 'Sell up',
              danger: true,
              run: () => act({ do: 'sellUp' }),
            },
          })
        }
      >
        Sell up
      </Buy>
    </Tip>
  );
}

function Contracts() {
  const sim = game.sim!;
  const list = sim.s.run.contracts;
  const now = sim.s.tick;
  const busy = list.filter((c) => c.state !== 'offer').length;
  return (
    <Section title="Contracts" aside={<span class="muted small">{busy}/{contractSlots(sim) + 1} signed</span>}>
      {list.length === 0 && <p class="muted">No offers right now. Clients write in every few minutes.</p>}
      <ul class="contracts">
        {list.map((c) => {
          const d = contractDef(c.def);
          const have = contractProgress(sim, c);
          const left = Math.max(0, (c.ends - now) / B.TPS);
          return (
            <li key={c.id} class={`card contract contract-${c.state}`}>
              <div class="card-title">{d.client}</div>
              <div class="card-text">{contractText(c)}</div>
              <div class="card-meta">
                Pays {gold(c.pay)}
                {c.favours > 0 && ` + ${c.favours} favour${c.favours > 1 ? 's' : ''}`}
                {c.fame > 0 && ` + ${num(c.fame)} fame`}
              </div>
              {c.state === 'offer' && (
                <div class="row-actions">
                  <button type="button" class="btn btn-primary btn-small" onClick={() => act({ do: 'accept', contract: c.id })}>
                    Sign ({clock(c.seconds)} to do it)
                  </button>
                  <button type="button" class="btn btn-plain btn-small" onClick={() => act({ do: 'decline', contract: c.id }, true)}>
                    Decline
                  </button>
                  <span class="muted small">Offer lapses in {clock(left)}</span>
                </div>
              )}
              {c.state === 'active' && (
                <>
                  <Bar value={have} max={c.n} kind="info" label={`${num(have)} / ${num(c.n)} · ${clock(left)} left`} />
                </>
              )}
              {c.state === 'done' && (
                <button type="button" class="btn btn-primary btn-small pulse" onClick={() => act({ do: 'claim', contract: c.id })}>
                  Collect payment
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function Regulars() {
  const sim = game.sim!;
  const list = [...sim.s.run.regulars].sort((a, b) => b.level - a.level).slice(0, 12);
  return (
    <Section title="Regulars" aside={<span class="muted small">heroes who keep coming back</span>}>
      {list.length === 0 && <p class="muted">Nobody has come back twice. Yet.</p>}
      <ul class="regulars">
        {list.map((r) => (
          <li key={r.id} class="regular">
            <Sprite id={`hero.${r.cls}`} size={36} />
            <div>
              <div class="card-title">
                {r.name} {r.here && <Stamp kind="info">Here now</Stamp>}
              </div>
              <div class="small muted">
                Level {r.level} {heroDef(r.cls).name} · {r.visits} visits, survived {r.survived} · lost {r.lost} friends here
              </div>
              {(r.grudgeName || r.favFix) && (
                <div class="small">
                  {r.grudgeName && <span>Holds a grudge against {r.grudgeName}. </span>}
                  {r.favFix && <span>Likes your {r.favFix}.</span>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Reviews() {
  const sim = game.sim!;
  const list = sim.s.run.reviews.slice(-8).reverse();
  const topic = commonTopic(sim);
  const stars = sim.s.run.recentStars;
  const avg = stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : 0;
  return (
    <Section title="Reviews" aside={stars.length > 0 && <span class="small">Average <Stars n={avg} /></span>}>
      {topic && (
        <div class="notice">
          <b>{topic.n} recent reviews say the same thing.</b> {topic.hint}
        </div>
      )}
      {list.length === 0 && <p class="muted">Survivors leave reviews. Nobody has survived to write one.</p>}
      <ul class="reviews">
        {list.map((r) => (
          <li key={r.id} class="review">
            <Stars n={r.stars} />
            <p class="review-text">“{r.text}”</p>
            <div class="small muted">
              {r.name}, {heroDef(r.cls).name} · {zoneAt(sim.s.run.floors[r.floor]?.zone ?? 0).code}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function GuildPanel() {
  return (
    <div class="panel guild-panel">
      <Section title="The Legend">
        <Kevin />
      </Section>
      <Contracts />
      <Reviews />
      <Regulars />
    </div>
  );
}
