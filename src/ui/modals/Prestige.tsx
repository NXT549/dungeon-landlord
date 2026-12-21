/** Kevin at the door, and the paperwork between runs: Deeds, perks and the next Charter. */
import { useState } from 'preact/hooks';
import { CHARTERS, PERKS } from '../../data';
import { game } from '../../app/game';
import { setUi } from '../../app/store';
import { appealCost, appealsLeft, legendTitle } from '../../sim/legend';
import { charterOpen, deedsFor, perkCost, perkLevel, whyNotPerk } from '../../sim/prestige';
import { Buy, Sprite, Stamp } from '../bits';
import { act } from '../control';
import { clock, gold, num } from '../hooks';
import { Icon } from '../Icon';
import { Tip, linesOf } from '../Tip';
import { Modal } from './Dialogs';

export function EvictionDialog() {
  const sim = game.sim!;
  const run = sim.s.run;
  const l = run.legend;
  if (!l.atDoor || sim.s.meta.between) return null;
  const cost = appealCost(sim);
  const left = appealsLeft(sim);
  const deeds = deedsFor(sim, true);
  return (
    <Modal title="There’s someone in your office" kind="eviction">
      <div class="eviction">
        <Sprite id="hero.legend" size={96} />
        <div>
          <p>
            <b>{legendTitle(l)}</b> has cleared every floor of {run.name}. He’s standing in your office with a sword, a lawyer and a packed lunch. The lawyer has
            a form.
          </p>
          <p class="muted">“It says here the building belongs to whoever gets to the bottom. It’s in the deeds, apparently. Sorry.”</p>
        </div>
      </div>
      <div class="eviction-choices">
        <Tip tag="div" body={() => ({ title: 'Deeds for this run', lines: linesOf((ls) => deedsFor(sim, true, ls)) })}>
          <button type="button" class="btn btn-primary big" onClick={() => act({ do: 'evicted' })}>
            Sign the papers and take {num(deeds)} Deeds
          </button>
        </Tip>
        <Buy
          kind="plain"
          cost={cost}
          why={left <= 0 ? 'The court has asked you to stop writing.' : run.gold < cost ? 'You can’t afford the lawyer.' : ''}
          onClick={() => act({ do: 'appeal' })}
        >
          Appeal ({left} left): he loses a few levels and goes away for a while
        </Buy>
      </div>
      <p class="muted small">Deeds buy permanent perks for every future building. Being evicted pays 25% more than selling up.</p>
    </Modal>
  );
}

export function BetweenRuns() {
  const sim = game.sim!;
  const meta = sim.s.meta;
  const [charter, setCharter] = useState('standard');
  const [name, setName] = useState('');
  if (!meta.between) return null;
  const last = meta.runs.at(-1);
  return (
    <div class="between">
      <header class="between-head">
        <div>
          <h1>Between leases</h1>
          <p class="muted">
            {last ? `${last.name} lasted ${clock(last.ticks / 10)} and ${last.how === 'evicted' ? 'went to Kevin' : 'was sold'} for ${num(last.deeds)} Deeds. ` : ''}
            Spend Deeds on perks, pick a Charter, and sign for the next building.
          </p>
        </div>
        <div class="deeds-count">
          <span class="res-icon" aria-hidden="true">
            <Icon name="log" size={20} />
          </span>
          <span class="res-num">{num(meta.deeds)}</span>
          <span class="res-name">Deeds</span>
        </div>
      </header>

      <section class="section">
        <h3>Perks</h3>
        <div class="perk-grid">
          {PERKS.map((p) => {
            const lvl = perkLevel(sim, p.id);
            const why = whyNotPerk(sim, p.id);
            const maxed = lvl >= p.max;
            const locked = (p.needs ?? []).some((n) => perkLevel(sim, n) === 0);
            return (
              <div key={p.id} class={`card perk ${maxed ? 'maxed' : ''} ${locked ? 'dim' : ''}`}>
                <div class="card-title">
                  {p.name} {p.max > 1 && <span class="muted small">{lvl}/{p.max}</span>}
                </div>
                <div class="card-text">{p.desc}</div>
                <div class="card-text muted small">{p.blurb}</div>
                {maxed ? (
                  <Stamp kind="good">Owned</Stamp>
                ) : (
                  <Buy small cost={0} costLabel={`${num(perkCost(sim, p.id))} Deeds`} why={why} onClick={() => act({ do: 'perk', id: p.id })}>
                    {lvl > 0 ? 'Improve' : 'Buy'}
                  </Buy>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section class="section">
        <h3>Charter for the next building</h3>
        <div class="charter-grid">
          {CHARTERS.map((c) => {
            const open = charterOpen(sim, c.id);
            return (
              <button
                type="button"
                key={c.id}
                class={`card charter ${charter === c.id ? 'active' : ''} ${open ? '' : 'dim'}`}
                aria-pressed={charter === c.id}
                aria-disabled={!open}
                title={open ? '' : 'Needs a perk'}
                onClick={() => open && setCharter(c.id)}
              >
                <span class="card-title">
                  {c.name} {!open && <Stamp kind="dim">Locked</Stamp>}
                  {charter === c.id && (
                    <Stamp kind="good">
                      <Icon name="check" size={11} /> Chosen
                    </Stamp>
                  )}
                </span>
                <span class="card-text">{c.blurb}</span>
                <span class="pros">{c.pros.map((p) => `+ ${p}`).join('\n')}</span>
                <span class="cons">{c.cons.map((p) => `− ${p}`).join('\n')}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section class="section sign">
        <label class="field">
          <span>Name the new building (or leave it to the estate agent)</span>
          <input type="text" maxLength={32} value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} placeholder="The Damp Arms" />
        </label>
        <button
          type="button"
          class="btn btn-primary big"
          onClick={() => {
            if (act({ do: 'charter', id: charter, name }).ok) setUi({ floor: 0, cell: -1, tool: null, tab: 'build' });
          }}
        >
          Sign the lease
        </button>
        <p class="muted small">You keep Deeds, perks, achievements, collections and known fixtures. Gold, fame, rooms and tenants stay with the old building.</p>
      </section>
      {meta.runs.length > 0 && (
        <section class="section">
          <h3>Past buildings</h3>
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Lasted</th>
                <th>Floors</th>
                <th>Gold</th>
                <th>Deeds</th>
                <th>Ended</th>
              </tr>
            </thead>
            <tbody>
              {meta.runs.map((r) => (
                <tr key={r.n}>
                  <td>{r.n}</td>
                  <td>{r.name}</td>
                  <td>{clock(r.ticks / 10)}</td>
                  <td>{r.floors}</td>
                  <td>{gold(r.gold)}</td>
                  <td>{num(r.deeds)}</td>
                  <td>{r.how === 'evicted' ? 'Evicted' : 'Sold'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
