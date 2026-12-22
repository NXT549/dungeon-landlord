/** The throne: giving it all up for Crowns, spending them, and what's been done across every reign. */
import { game } from '../../app/game';
import { setUi, ui, type ThroneTab } from '../../app/store';
import { ACHIEVEMENTS, B, PERKS, perkDef } from '../../data';
import { canAbdicate, crownsFor, earnedToAbdicate, hasPerk, perkBlocked, unspent } from '../../sim/prestige';
import { Badge } from '../art/Badge';
import { Meter } from '../bits';
import { act } from '../control';
import { clock, num } from '../hooks';
import { Icon } from '../Icon';
import { Modal } from './Dialogs';

/** One decimal while it's small, so half a percent doesn't read as a whole one. */
const percent = (share: number): string => (share < 0.1 ? `${Math.round(share * 1000) / 10}%` : `${num(Math.round(share * 100))}%`);

function Reign() {
  const sim = game.sim!;
  const { run, meta } = sim.s;
  const gain = crownsFor(run.earned);
  const can = canAbdicate(sim);
  return (
    <>
      <p>
        Hand the lot to a cousin and start again. Businesses, gold, the guild and the map all go. <b>Crowns, perks and achievements stay.</b>
      </p>
      <p>
        Every Crown you’ve ever earned adds {percent(B.crownProfit)} to everything you earn, spent or not. You have {num(meta.crowns)}, for +
        {percent(B.crownProfit * meta.crowns)}.
      </p>
      <p class="throne-gain">
        <Badge name="crown" size={64} />
        <span>
          <b>{num(gain)}</b> Crowns for this reign
        </span>
      </p>
      {!can && (
        <>
          <Meter value={run.earned} max={earnedToAbdicate()} label="Earnings towards abdicating" />
          <p class="muted small">
            Worth doing from {B.crownsToAbdicate} Crowns: {num(run.earned)} of {num(earnedToAbdicate())} gold earned this reign.
          </p>
        </>
      )}
      <div class="row-actions end">
        <button
          type="button"
          class={`btn ${can ? 'btn-danger' : 'btn-plain'}`}
          disabled={!can}
          onClick={() =>
            setUi({
              confirm: {
                title: 'Abdicate?',
                text: `You start again with nothing but ${num(gain)} more Crowns, your perks and your achievements.`,
                yes: 'Abdicate',
                danger: true,
                run: () => act({ do: 'abdicate' }),
              },
            })
          }
        >
          Abdicate
        </button>
      </div>
    </>
  );
}

function Perks() {
  const sim = game.sim!;
  return (
    <>
      <p>
        <b>{num(unspent(sim))} Crowns to spend.</b> Spending them never lowers your income bonus.
      </p>
      {PERKS.map((p) => {
        const owned = hasPerk(sim, p.id);
        const can = !owned && perkBlocked(sim, p.id) === null;
        const locked = p.needs !== undefined && !hasPerk(sim, p.needs);
        return (
          <button key={p.id} type="button" class={`perk ${owned ? 'owned' : can ? 'can' : ''}`} aria-disabled={!can} onClick={() => act({ do: 'perk', id: p.id })}>
            <span>
              <b>{p.name}</b>
              <small>
                {p.desc}
                {locked && ` Needs ${perkDef(p.needs!).name}.`}
              </small>
            </span>
            <span class="perk-cost">
              {owned ? (
                <>
                  <Icon name="check" size={16} /> Yours
                </>
              ) : (
                <>
                  <Badge name="crown" size={24} /> {p.cost.toLocaleString('en-US')}
                  <span class="sr"> Crowns</span>
                </>
              )}
            </span>
          </button>
        );
      })}
    </>
  );
}

function Records() {
  const { meta } = game.sim!.s;
  return (
    <>
      <p>
        <b>
          {meta.achievements.length} of {ACHIEVEMENTS.length} achievements.
        </b>{' '}
        Each adds {percent(B.achievementProfit)} to everything you earn.
      </p>
      <ul class="records">
        {ACHIEVEMENTS.map((a) => {
          const done = meta.achievements.includes(a.id);
          return (
            <li key={a.id} class={done ? 'done' : ''}>
              {done ? <Badge name="medal" size={30} /> : <Icon name="box" size={20} />}
              <span>
                <b>{a.name}</b>
                <small>{a.desc}</small>
              </span>
              <span class="sr">{done ? 'Done' : 'Not yet'}</span>
            </li>
          );
        })}
      </ul>
      {meta.reigns.length > 0 && (
        <>
          <h3>Past reigns</h3>
          <table class="keys">
            <tbody>
              {[...meta.reigns].reverse().map((r) => (
                <tr key={r.n}>
                  <th>Reign {r.n}</th>
                  <td>
                    {clock(r.ticks / B.TPS)}, {r.regions + 1} regions, {num(r.crowns)} Crowns
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

const TABS: { id: ThroneTab; name: string }[] = [
  { id: 'reign', name: 'Abdicate' },
  { id: 'perks', name: 'Perks' },
  { id: 'records', name: 'Records' },
];

export function ThroneDialog() {
  if (!game.sim) return null;
  return (
    <Modal title="The throne" picture="throne" onClose={() => setUi({ modal: null })}>
      <div class="tactics" role="group" aria-label="Throne pages">
        {TABS.map((t) => (
          <button key={t.id} type="button" class={ui.throne === t.id ? 'on' : ''} aria-pressed={ui.throne === t.id} onClick={() => setUi({ throne: t.id })}>
            {t.name}
          </button>
        ))}
      </div>
      {ui.throne === 'reign' ? <Reign /> : ui.throne === 'perks' ? <Perks /> : <Records />}
    </Modal>
  );
}

/** Holding the whole map: the game's ending, though you're welcome to stay. */
export function CrownedDialog() {
  const sim = game.sim;
  if (!sim) return null;
  const { run, meta, tick } = sim.s;
  const close = (): void => setUi({ modal: null });
  return (
    <Modal title="Crowned" picture="throne" onClose={close}>
      <p class="throne-gain">
        <Badge name="crown" size={72} /> The whole map is yours.
      </p>
      <p>
        Twenty-four regions, one landlord. It took {run.n === 1 ? 'one reign' : `${run.n} reigns`} and {clock((meta.crowned ?? tick) / B.TPS)} of trading. Mort
        would like a word about the rent.
      </p>
      <p class="muted small">You can stay on as long as you like.</p>
      <div class="row-actions end">
        <button type="button" class="btn btn-gold" onClick={close}>
          Carry on
        </button>
      </div>
    </Modal>
  );
}
