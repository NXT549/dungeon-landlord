import { B, FIXTURES, NEED_TEXT, TAG_TEXT, TENANTS, tenantDef, traitDef, zoneAt } from '../../data';
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { rerollCost } from '../../sim/actions';
import { listingSlots } from '../../sim/tenants';
import type { Applicant } from '../../sim/types';
import { Buy, Section, Sprite, Stamp, moodWord } from '../bits';
import { act, selectFloor } from '../control';
import { clock, pct } from '../hooks';
import { Tip } from '../Tip';

function ApplicantCard({ a }: { a: Applicant }) {
  const sim = game.sim!;
  const def = tenantDef(a.species);
  const choosing = ui.tool?.kind === 'hire' && ui.tool.applicant === a.id;
  const left = Math.max(0, (a.expires - sim.s.tick) / B.TPS);
  // Empty lairs on any floor this species can live on.
  const lairs = sim.s.run.floors.reduce(
    (n, f) => n + f.rooms.filter((r) => LAIRS.has(r.fix) && r.tenant === 0 && f.zone >= def.zone).length,
    0,
  );
  return (
    <div class={`card applicant ${choosing ? 'active' : ''}`}>
      <Sprite id={`tenant.${a.species}`} size={64} />
      <div class="card-body">
        <div class="card-title">
          {a.name} <span class="muted small">level {a.level} {def.name}</span>
        </div>
        <div class="card-text">{def.blurb}</div>
        <div class="traits">
          {a.traits.map((id) => (
            <Tip key={id} body={() => ({ title: traitDef(id).name, text: traitDef(id).blurb })}>
              <span class="trait">{traitDef(id).name}</span>
            </Tip>
          ))}
        </div>
        <div class="card-text small">
          <b>Wants:</b> {def.needs.map((n) => NEED_TEXT[n.id]!.name.toLowerCase()).join(', ')}.{' '}
          {def.likes.length > 0 && (
            <>
              <b>Likes:</b> {def.likes.map(who).join(', ')}.{' '}
            </>
          )}
          {def.hates.length > 0 && (
            <>
              <b>Hates:</b> {def.hates.map(who).join(', ')}.
            </>
          )}
        </div>
        <div class="card-text small muted">
          Previous address: {a.previous.replace(/\.$/, '')}. Reason for moving: {a.reason}
        </div>
        <div class="card-meta">
          Offers <b>{pct(a.rent)}</b> of whatever they take · lives on {zoneAt(def.zone).code} or deeper · withdraws in {clock(left)}
        </div>
        <div class="row-actions">
          <Buy
            small
            why={lairs === 0 ? 'You need an empty lair on a floor they can live on. Build one first.' : ''}
            onClick={() => setUi({ tool: choosing ? null : { kind: 'hire', applicant: a.id }, cell: -1 })}
          >
            {choosing ? 'Tap an empty lair on the map…' : 'Choose a lair'}
          </Buy>
          <button type="button" class="btn btn-plain btn-small" onClick={() => act({ do: 'turnAway', applicant: a.id }, true)}>
            Turn away
          </button>
        </div>
      </div>
    </div>
  );
}

/** A species or a tag, as words. */
const who = (x: string): string => TENANTS.find((t) => t.id === x)?.plural.toLowerCase() ?? TAG_TEXT[x] ?? x;

const LAIRS = new Set(FIXTURES.filter((f) => f.kind === 'lair').map((f) => f.id));

export function TenantsPanel() {
  const sim = game.sim!;
  const run = sim.s.run;
  return (
    <div class="panel tenants-panel">
      <Section
        title="Listings"
        aside={
          <span class="muted small">
            {run.applicants.length}/{listingSlots(sim)} applications
          </span>
        }
      >
        {run.applicants.length === 0 && <p class="muted">Nobody is asking right now. New applications arrive every few minutes.</p>}
        <div class="card-list">
          {run.applicants.map((a) => (
            <ApplicantCard key={a.id} a={a} />
          ))}
        </div>
        <div class="row-actions">
          <Buy kind="plain" small cost={rerollCost(sim)} onClick={() => act({ do: 'reroll', favour: false })}>
            Place a new advert
          </Buy>
          <Buy kind="plain" small costLabel="1 favour" why={run.favours < 1 ? 'You don’t have a Favour to call in.' : ''} onClick={() => act({ do: 'reroll', favour: true })}>
            Call in a favour (better monsters)
          </Buy>
        </div>
      </Section>
      <Section title="Tenants" aside={<span class="muted small">{run.tenants.length} housed</span>}>
        {run.tenants.length === 0 && <p class="muted">Nobody lives here yet. Build a lair, then pick an applicant.</p>}
        <ul class="tenant-list">
          {run.tenants.map((t) => {
            const m = moodWord(t.mood);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  class="tenant-row"
                  onClick={() => {
                    selectFloor(t.floor);
                    setUi({ cell: t.cell });
                  }}
                >
                  <Sprite id={`tenant.${t.species}`} size={40} />
                  <span class="tenant-name">
                    <b>{t.name}</b>
                    <span class="muted small">
                      lv {t.level} {tenantDef(t.species).name} · {zoneAt(run.floors[t.floor]!.zone).code}
                    </span>
                  </span>
                  <span class={`mood mood-${m.kind}`}>
                    <Sprite id={m.face} size={16} /> {m.word}
                  </span>
                  {t.ko > 0 && <Stamp kind="bad">KO</Stamp>}
                  {t.notice > 0 && <Stamp kind="bad">Leaving</Stamp>}
                </button>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
