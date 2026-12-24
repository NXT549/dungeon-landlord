/** Islands you've finished with: what each of them came to, what you brought away, and what you'll put up with next time. */
import { useMemo, useRef, useState } from 'preact/hooks';
import { game } from '../app/game';
import { memento } from '../app/showpiece';
import { setUi, ui } from '../app/store';
import { B, CLAUSE_LIST, HEIRLOOMS, HEIRLOOM_LIST, LEASES, TRAITS, type HeirloomDef } from '../data';
import { STEWARD } from '../render/art/cast';
import { Heirloom } from '../render/art/heirlooms';
import { Island } from '../render/board/Island';
import { viewOf } from '../render/board/Land';
import { Miniature } from '../render/board/Miniature';
import { BOARD } from '../render/board/geometry';
import { still } from '../render/still';
import { inFull, inOtherWords, listed, lower, mapOf, num, percent, plural, valuation, yearOf, type Deed, type Line, type Sim } from '../sim';
import { Away, Bust, Fact, Fold, Press } from './bits';
import { useSize } from './hooks';
import { Icon } from './Icon';
import { Modal, leave, shut } from './Modal';
import { whole } from './say';
import { Sum } from './Tip';

// ---------------------------------------------------------------------------------------------
// Handing one over
// ---------------------------------------------------------------------------------------------

/** What the valuer says, and how they get there. */
export function GivenDialog({ sim }: { sim: Sim }) {
  const lines: Line[] = [];
  const value = valuation(sim, lines);
  const more = game.records.offered.length > 0;
  return (
    <Modal title={`${sim.s.name} is handed over`} badge="key">
      <div class="asked">
        <Bust art={STEWARD} size={76} />
        <p>
          The Crown’s valuer has been round twice, tapping on things, and calls it {inOtherWords(value)}. I’ve kept one of the keys. Nobody knows what it’s for.
        </p>
      </div>
      <Sum title="The valuation" lines={lines} total={num(value)} />
      <div class="buttons end">
        <button type="button" class="btn btn-main" data-first onClick={() => (more ? setUi({ modal: 'keep' }) : another())}>
          {more ? 'Take something with you' : 'Find another island'}
        </button>
      </div>
    </Modal>
  );
}

/** Back to the title, with a lease ready to sign. */
function another(): void {
  if (game.sim) leave();
  setUi({ modal: null, asking: true, heirloom: game.records.heirlooms.at(-1) ?? null });
}

/** One thing, out of three. */
export function KeepDialog() {
  const { offered } = game.records;
  return (
    <Modal title="One thing to take with you" badge="house" onClose={shut}>
      <p>The boat isn’t big, and neither is the next Hall. It’s yours for good, though, and any island after this one can have it.</p>
      <div class="choices">
        {offered.map((id) => (
          <Thing
            key={id}
            it={HEIRLOOMS[id]}
            go={() => {
              game.keep(id);
              another();
            }}
          />
        ))}
      </div>
    </Modal>
  );
}

/** Something to bring: what it looks like, what's said about it, and what it does. */
const Thing = ({ it, go, on }: { it: HeirloomDef; go: () => void; on?: boolean }) => (
  <button type="button" class="choice pictured" aria-pressed={on} onClick={go}>
    <Heirloom id={it.id} size={72} />
    <span>
      <b>
        {it.name}
        {on && <Icon name="check" size={18} />}
      </b>
      <small>{it.text}</small>
      <small class="comes">{inFull(it)}</small>
    </span>
  </button>
);

// ---------------------------------------------------------------------------------------------
// Asking for another
// ---------------------------------------------------------------------------------------------

/** What to put on the boat, out of everything you've brought away so far. */
export function BringDialog() {
  const take = (heirloom: typeof ui.heirloom): void => setUi({ heirloom, modal: null });
  return (
    <Modal title="What to bring" badge="house" onClose={shut}>
      <p>There’s room for one.</p>
      <div class="choices">
        {[...game.records.heirlooms].reverse().map((id) => (
          <Thing key={id} it={HEIRLOOMS[id]} on={ui.heirloom === id} go={() => take(id)} />
        ))}
        <button type="button" class="choice" aria-pressed={ui.heirloom === null} onClick={() => take(null)}>
          <b>
            Nothing
            {ui.heirloom === null && <Icon name="check" size={18} />}
          </b>
          <small>The way you did it the first time.</small>
        </button>
      </div>
    </Modal>
  );
}

/** Seven things to put up with, and what the valuer makes of anybody who does. */
export function PrintDialog() {
  const { clauses } = ui;
  const by = CLAUSE_LIST.reduce((n, c) => (clauses.includes(c.id) ? n * (1 + c.worth) : n), 1);
  return (
    <Modal title="The small print" badge="letter" onClose={shut}>
      <p>Nobody has to have any of it. The Crown’s valuer thinks more of an island that was hard work.</p>
      <div class="choices">
        {CLAUSE_LIST.map((c) => {
          const on = clauses.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              class="choice ticked"
              aria-pressed={on}
              onClick={() => setUi({ clauses: on ? clauses.filter((id) => id !== c.id) : [...clauses, c.id] })}
            >
              <Icon name={on ? 'check' : 'box'} size={20} />
              <span>
                <b>
                  {c.name}
                  <i>+{percent(c.worth)}</i>
                </b>
                <small>{c.text}</small>
                <small class="comes">{inFull(c)}</small>
              </span>
            </button>
          );
        })}
      </div>
      <div class="buttons end">
        <button type="button" class="btn btn-main" onClick={shut}>
          {clauses.length === 0 ? 'None, thank you' : `Agree to ${clauses.length === CLAUSE_LIST.length ? 'all of it' : plural(clauses.length, 'clause')}, for ${percent(by - 1)} more`}
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
// Looking back
// ---------------------------------------------------------------------------------------------

/** The board, with everything on it that there was. Nobody's about. */
const Memento = still<{ d: Deed }>(({ d }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [w, h] = useSize(ref);
  const view = useMemo(() => viewOf(memento(d)), [d]);
  const scale = Math.min(w / BOARD.w, h / BOARD.h);
  return (
    <div ref={ref} class="memento" style={{ aspectRatio: `${BOARD.w} / ${BOARD.h}` }} role="img" aria-label={`${d.name}, as you left it`}>
      {w > 0 && <Island view={view} scale={scale} ox={(w - BOARD.w * scale) / 2} oy={(h - BOARD.h * scale) / 2} w={w} h={h} />}
    </div>
  );
});

const Small = still<{ d: Deed }>(({ d }) => <Miniature map={mapOf(d)} />);

const yearIn = (day: number): number => yearOf(day * B.HOURS);

/** How it ended, in as few words as will do. */
function ending(d: Deed): string {
  if (d.how === 'broke') return `Taken back in year ${yearIn(d.days)}`;
  if (d.how === 'empty') return `Deserted in year ${yearIn(d.days)}`;
  return `${d.won?.how === 'prince' ? 'Merchant Prince' : 'Bought'} in year ${yearIn(d.won?.day ?? d.days)}`;
}

const Looked = ({ d }: { d: Deed }) => (
  <>
    {d.land !== '' && <Memento d={d} />}
    <p>
      Valued at {num(d.value)}: {inOtherWords(d.value)}.
    </p>
    <dl class="facts">
      <Fact name="Settlers">{num(d.people)}</Fact>
      <Fact name="Worth">{whole(d.worth)} marks</Fact>
      <Fact name="On show">{plural(d.shown.length, 'masterpiece')}</Fact>
      <Fact name="Island number">{d.seed}</Fact>
    </dl>
    <p class="soft">
      {LEASES[d.lease].name}
      {d.clauses.length > 0 && ` with ${listed(CLAUSE_LIST.filter((c) => d.clauses.includes(c.id)).map((c) => lower(c.name)))}`}.
      {d.trait && ` Known for ${lower(TRAITS[d.trait].name)}.`}
      {d.heirloom && ` You brought ${lower(HEIRLOOMS[d.heirloom].name)}.`}
    </p>
  </>
);

export function RecordsDialog() {
  const { islands, heirlooms, offered } = game.records;
  const [open, set] = useState<Deed | null>(null);
  const list = [...islands].sort((a, b) => b.value - a.value);
  return (
    <Modal title="Islands you’ve had" badge="map" onClose={shut}>
      {offered.length > 0 && (
        <Press main can go={() => setUi({ modal: 'keep' })}>
          Choose something to take with you
        </Press>
      )}
      <ul class="list">
        {list.map((d, i) => (
          <Fold
            key={i}
            open={open === d}
            flip={() => set(open === d ? null : d)}
            picture={<Small d={d} />}
            name={d.name}
            under={ending(d)}
            end={<b class="valued">{num(d.value)}</b>}
          >
            <Looked d={d} />
          </Fold>
        ))}
      </ul>
      {heirlooms.length > 0 && (
        <Away name={`Brought away: ${heirlooms.length} of ${HEIRLOOM_LIST.length}`}>
          {() => (
            <ul class="list rights kept">
              {heirlooms.map((id) => (
                <li key={id}>
                  <Heirloom id={id} size={56} />
                  <span>
                    <b>{HEIRLOOMS[id].name}</b>
                    <small>{inFull(HEIRLOOMS[id])}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Away>
      )}
    </Modal>
  );
}
