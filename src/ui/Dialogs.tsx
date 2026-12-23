/** The dialogs: a question from outside, a new charter, the end of the game, settings and saving, and how it works. */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { game } from '../app/game';
import { pushModal } from '../app/modals';
import { notice, setUi, tidyUi, ui } from '../app/store';
import { unlockAudio } from '../audio/context';
import { B, CHARTERS, EVENTS, LEASES } from '../data';
import { Badge, type BadgeName } from '../render/art/Badge';
import { STEWARD } from '../render/art/cast';
import { CharterPicture } from '../render/charters';
import { charterFee, dayOf, inDays, lower, netWorth, num, plural, warTax, yearOf, type Sim } from '../sim';
import { importCode } from '../sim/save';
import { Bust } from './bits';
import { act, eventBadge, eventText } from './control';
import { Icon } from './Icon';
import { dateText, whole } from './say';
import { TABS } from './tabs';

interface ModalProps {
  title: string;
  children: ComponentChildren;
  onClose?: () => void;
  badge?: BadgeName;
  wide?: boolean;
}

export function Modal({ title, children, onClose, badge, wide = false }: ModalProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  // The entry keeps pointing at the latest onClose, so Escape always runs the current one.
  const entry = useRef<{ close?: () => void }>({});
  entry.current.close = onClose;
  useEffect(() => {
    const before = document.activeElement;
    // Whatever's inside comes first. Failing that, the way out.
    const find = (what: string) => ref.current?.querySelector<HTMLElement>(what);
    const el = find('[data-first]') ?? find('.modal-body button, .modal-body input, .modal-body select, .modal-body textarea') ?? find('button');
    el?.focus({ preventScroll: true });
    const pop = pushModal(entry.current);
    return () => {
      pop();
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  /** Tab goes round and round inside it, and never behind it. */
  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'Tab') return;
    const all = [...ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select, textarea, summary, a[href], [tabindex="0"]')].filter((x) => x.offsetParent !== null);
    const [first, last] = [all[0], all.at(-1)];
    const at = document.activeElement;
    if (e.shiftKey && at === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first?.focus();
    }
  };
  return (
    <div class="modal-back" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} class={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onKeyDown={onKeyDown}>
        <header class="modal-head">
          {badge && <Badge name={badge} size={38} />}
          <h2>{title}</h2>
          {onClose && (
            <button type="button" class="round" onClick={onClose} aria-label="Close" title="Close (Esc)">
              <Icon name="close" size={16} />
            </button>
          )}
        </header>
        <div class="modal-body">{children}</div>
      </div>
    </div>
  );
}

const shut = (): void => setUi({ modal: null });

function ConfirmDialog() {
  const c = ui.confirm;
  if (!c) return null;
  const close = (): void => setUi({ confirm: null });
  return (
    <Modal title={c.title} onClose={close}>
      <div class="asked">
        <Bust art={STEWARD} size={76} />
        <p>{c.text}</p>
      </div>
      <div class="row-actions end">
        <button type="button" class="btn btn-plain" onClick={close}>
          Cancel
        </button>
        <button
          type="button"
          class={`btn ${c.danger ? 'btn-danger' : 'btn-gold'}`}
          onClick={() => {
            close();
            c.run();
          }}
        >
          {c.yes}
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
// Things the game has to say
// ---------------------------------------------------------------------------------------------

/** Somebody at the gate who won't go away without an answer. */
function QuestionDialog({ sim }: { sim: Sim }) {
  const q = sim.s.question;
  const def = q && EVENTS[q.id];
  // It may have been settled, or have settled itself, since it was opened.
  useEffect(() => {
    if (!q) shut();
  }, [q]);
  if (!q || !def?.choices) return null;
  const about = sim.s.events.find((h) => h.id === q.id);
  return (
    <Modal title={def.name} badge={eventBadge(q.id)} onClose={shut}>
      <p class="said big-said">{eventText(def.text, { town: about?.town })}</p>
      <div class="choices">
        {def.choices.map((c, i) => (
          <button
            key={c.label}
            type="button"
            class="choice"
            onClick={() => {
              shut();
              act({ t: 'answer', choice: i as 0 | 1 });
            }}
          >
            <b>
              {c.label}
              {q.id === 'tax' && i === 0 && (
                <span class="amount">
                  <i class="coin" aria-hidden="true" />
                  {num(warTax(sim))}
                </span>
              )}
            </b>
            <small>{c.text}</small>
          </button>
        ))}
      </div>
      <p class="soft small">
        You can close this and think about it. If nobody’s heard from you in {inDays(sim, q.until)}, it’s “{lower(def.choices[0].label)}”.
      </p>
    </Modal>
  );
}

function CharterDialog({ sim }: { sim: Sim }) {
  const { rank, name } = sim.s;
  const c = CHARTERS[rank]!;
  const next = CHARTERS[rank + 1];
  return (
    <Modal title={c.name} badge="crown" onClose={shut}>
      <div class="asked pictured">
        <CharterPicture rank={rank} />
        <div>
          <p class="big-said">{c.text}</p>
          <p>{name} can now have:</p>
          <ul class="gives">
            {c.gives.map((g) => (
              <li key={g}>
                <Icon name="check" size={14} />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {next && (
        <p class="soft">
          Next, a {lower(next.name)}: {next.settlers} settlers, {next.standing} standing and {num(charterFee(sim, rank + 1))} marks.
        </p>
      )}
      <div class="row-actions end">
        <button type="button" class="btn btn-gold" onClick={shut}>
          Very good
        </button>
      </div>
    </Modal>
  );
}

const Score = ({ sim }: { sim: Sim }) => {
  const { s } = sim;
  const [years, days] = [yearOf(s.tick) - 1, dayOf(s.tick) % (B.DAYS * 4)];
  const made = Object.entries(s.count).reduce((n, [k, v]) => (k.startsWith('made.') ? n + v : n), 0);
  const rows: [string, string][] = [
    ['Lease', LEASES[s.lease].name],
    ['Time taken', [years && plural(years, 'year'), days && plural(days, 'day')].filter(Boolean).join(' and ') || 'No time at all'],
    ['Settlers', num(s.settlers.length)],
    ['Buildings', num(s.buildings.filter((b) => b.level > 0).length)],
    ['What it’s all worth', `${whole(netWorth(sim))} marks`],
    ['Things made', num(Math.round(made))],
    ['Contracts kept', num(s.count.kept ?? 0)],
    ['Island number', String(s.seed)],
  ];
  return (
    <table class="sum score">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row">{k}</th>
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

/** Back to the lid of the box, for another go. */
function leave(): void {
  game.quit();
  tidyUi();
}

function WonDialog({ sim }: { sim: Sim }) {
  const prince = sim.s.won?.how === 'prince';
  return (
    <Modal title={prince ? 'A Merchant Prince' : 'The freehold is yours'} badge={prince ? 'ring' : 'key'} onClose={shut} wide>
      <div class="asked pictured">
        <CharterPicture rank={CHARTERS.length - 1} />
        <p class="big-said">
          {prince
            ? `${sim.s.name} is worth more than the Crown is, which the Crown has noticed. You’re to be called a Merchant Prince. There’s a hat.`
            : `The King has signed, and nobody can put your rent up but you. ${sim.s.name} is yours outright: the hills, the mere, the sheep, and the drains.`}
        </p>
      </div>
      <Score sim={sim} />
      <div class="row-actions end">
        <button type="button" class="btn btn-plain" onClick={leave}>
          Back to the title
        </button>
        <button type="button" class="btn btn-gold" data-first onClick={shut}>
          Keep playing
        </button>
      </div>
    </Modal>
  );
}

function OverDialog({ sim }: { sim: Sim }) {
  const broke = sim.s.over === 'broke';
  return (
    <Modal title={broke ? 'The lease is up' : 'Nobody lives here'} badge="trouble" wide>
      <div class="asked">
        <Bust art={STEWARD} size={96} />
        <p class="big-said">
          {broke
            ? `The treasury was empty for ${B.GRACE} days, so the Crown has taken the island back. A man has been to count the spoons. I’ve told him there were more.`
            : `The last settler has gone, and left the gate open. An island with nobody on it is just a rock with a Hall. The Crown has it back.`}
        </p>
      </div>
      <Score sim={sim} />
      <div class="row-actions end">
        {game.hasBackup() && (
          <button
            type="button"
            class="btn btn-plain"
            onClick={() => {
              try {
                game.restoreBackup();
                tidyUi();
              } catch (e) {
                notice('error', 'trouble', e instanceof Error ? e.message : 'That backup wouldn’t open.');
              }
            }}
          >
            Go back a few minutes
          </button>
        )}
        <button type="button" class="btn btn-gold" onClick={leave}>
          Try another island
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
// Settings and saving
// ---------------------------------------------------------------------------------------------

const message = (e: unknown, otherwise: string): string => (e instanceof Error ? e.message : otherwise);

function SaveTools() {
  const [code, setCode] = useState('');
  const [paste, setPaste] = useState('');
  const [error, setError] = useState('');
  return (
    <>
      <h3>Saving</h3>
      <p class="soft small">The game saves itself every 20 seconds and whenever you close it. A save code is the whole colony as text, for keeping or for moving to another machine.</p>
      <div class="row-actions">
        <button
          type="button"
          class="btn btn-plain"
          disabled={!game.sim}
          onClick={() => {
            const text = game.exportSave();
            setCode(text);
            navigator.clipboard?.writeText(text).then(
              () => notice('good', 'letter', 'Save code copied', 'Paste it somewhere safe.'),
              () => undefined,
            );
          }}
        >
          Copy save code
        </button>
        <button
          type="button"
          class="btn btn-plain"
          disabled={!game.hasBackup()}
          title="The game keeps one older copy of itself, from a few minutes ago or from before you started a new game."
          onClick={() =>
            setUi({
              confirm: {
                title: 'Go back to the backup?',
                text: 'The game you’re playing becomes the backup, so doing it again brings it back.',
                yes: 'Go back',
                run: () => {
                  try {
                    game.restoreBackup();
                    tidyUi();
                    notice('good', 'letter', 'Backup restored', 'As you were.');
                  } catch (e) {
                    setError(message(e, 'That backup wouldn’t open.'));
                  }
                },
              },
            })
          }
        >
          Restore backup
        </button>
      </div>
      {code && <textarea class="code" readOnly value={code} rows={3} onFocus={(e) => e.currentTarget.select()} aria-label="Your save code" />}
      <label class="field">
        <span>Load a save code</span>
        <textarea class="code" rows={2} value={paste} onInput={(e) => setPaste(e.currentTarget.value)} placeholder="FH1:…" />
      </label>
      {error && <p class="error">{error}</p>}
      <div class="row-actions">
        <button
          type="button"
          class="btn btn-plain"
          disabled={!paste.trim()}
          onClick={() => {
            // Check the code before asking anything: a typo shouldn't get as far as "are you sure?".
            let what: string;
            try {
              const { state } = importCode(paste);
              what = `It’s ${state.name}, ${lower(dateText(state.tick))}, with ${plural(state.settlers.length, 'settler')}.`;
              setError('');
            } catch (e) {
              return setError(message(e, 'That save code didn’t work.'));
            }
            setUi({
              confirm: {
                title: 'Load this colony?',
                text: `${what} It takes the place of the one you have now, which becomes the backup.`,
                yes: 'Load it',
                danger: true,
                run: () => {
                  game.importSave(paste);
                  tidyUi();
                  notice('good', 'letter', 'Save loaded', 'Everybody’s where you left them.');
                },
              },
            });
          }}
        >
          Load it
        </button>
      </div>
      <div class="row-actions apart">
        <button
          type="button"
          class="btn btn-danger"
          onClick={() =>
            setUi({
              confirm: {
                title: 'Delete everything?',
                text: 'This throws away your colony and its backup. It can’t be undone.',
                yes: 'Delete everything',
                danger: true,
                run: () => game.hardReset(),
              },
            })
          }
        >
          Delete everything
        </button>
      </div>
    </>
  );
}

const Toggle = ({ on, set, children }: { on: boolean; set: (on: boolean) => void; children: string }) => (
  <label class="toggle">
    <input
      type="checkbox"
      checked={on}
      onChange={(e) => {
        set(e.currentTarget.checked);
        unlockAudio();
      }}
    />
    <span>{children}</span>
  </label>
);
const Volume = ({ value, off, set, children }: { value: number; off: boolean; set: (n: number) => void; children: string }) => (
  <label class="field">
    <span>{children}</span>
    <input type="range" min={0} max={1} step={0.05} value={value} disabled={off} onInput={(e) => set(Number(e.currentTarget.value))} />
  </label>
);

function SettingsDialog() {
  const s = game.settings;
  const { sim } = game;
  return (
    <Modal title="Settings" onClose={shut}>
      {sim && (
        <div class="row-actions">
          <button type="button" class="btn btn-gold" onClick={() => setUi({ modal: 'help' })}>
            How it works
          </button>
          <button
            type="button"
            class="btn btn-plain"
            onClick={() => {
              leave();
            }}
          >
            Save and quit
          </button>
        </div>
      )}
      {sim && (
        <label class="field">
          <span>What the colony’s called</span>
          <input type="text" class="text" maxLength={24} value={sim.s.name} onChange={(e) => act({ t: 'rename', name: e.currentTarget.value })} />
        </label>
      )}
      <Toggle on={s.sound} set={(sound) => game.updateSettings({ sound })}>
        Sound effects
      </Toggle>
      <Volume value={s.volume} off={!s.sound} set={(volume) => game.updateSettings({ volume })}>
        Effects volume
      </Volume>
      <Toggle on={s.music} set={(music) => game.updateSettings({ music })}>
        Music
      </Toggle>
      <Volume value={s.musicVolume} off={!s.music} set={(musicVolume) => game.updateSettings({ musicVolume })}>
        Music volume
      </Volume>
      <Toggle on={s.motion === 'reduced'} set={(on) => game.updateSettings({ motion: on ? 'reduced' : 'auto' })}>
        Keep the board still
      </Toggle>
      <SaveTools />
      {game.saveFailed && <p class="error">The browser refused the last save. Copy a save code, to be safe.</p>}
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
// How it works
// ---------------------------------------------------------------------------------------------

const RULES: [badge: BadgeName, about: string, text: string][] = [
  ['key', 'You lease an island', 'from the Crown. Grow the colony, keep it solvent, and buy the island outright with a Royal Charter.'],
  ['build', 'Build', 'on the hexes in your lease. Where a thing goes matters: the figures on the board say how much. Press land outside the red line to buy the deed.'],
  ['people', 'Settlers', 'find their own work. You say how many hands each place gets, and which places choose first. They come if there are beds, wages and work, and leave if they’re miserable or there’s nothing for them to do.'],
  ['food', 'Every evening', 'each settler is paid, eats a loaf or a fish and burns some firewood, all bought from your stores. In winter they burn eight times what they do in summer.'],
  ['sun', 'Seasons', 'change everything. Grain grows from spring to autumn, wool comes in spring, days are short in winter, and prices follow.'],
  ['trade', 'Prices', 'answer supply and demand. Everything you sell brings its price down, and it takes days to recover. What’s cheap here is dear in another town.'],
  ['crown', 'The Crown', 'sends contracts, collects dues every season, and grants charters to colonies it likes. Each charter allows better buildings.'],
  ['trouble', 'If the treasury is empty', `for ${B.GRACE} days in a row, the Crown takes the island back. Sell something, or borrow.`],
];

const KEYS: [string, string][] = [
  ['Space', 'Stop and start the clock'],
  ['1  2  3', 'Speed'],
  [TABS.map((t) => t.name[0]).join('  '), 'The pages'],
  ['Arrows', 'Move over the island, once you’ve pressed it'],
  ['Enter', 'Pick or build there'],
  ['Shift', 'Hold it to build more than one'],
  ['+  −  0', 'Zoom'],
  ['Esc', 'Put down whatever you’re holding'],
];

function HelpDialog() {
  return (
    <Modal title="How it works" badge="letter" onClose={shut} wide>
      <ul class="help">
        {RULES.map(([badge, about, text]) => (
          <li key={about}>
            <Badge name={badge} size={38} />
            <span>
              <b>{about}</b> {text}
            </span>
          </li>
        ))}
      </ul>
      <p class="soft">Any figure will tell you where it came from, if you point at it or press it.</p>
      <table class="keys">
        <tbody>
          {KEYS.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">
                {k.split('  ').map((x) => (
                  <kbd key={x}>{x}</kbd>
                ))}
              </th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}

export function Dialogs() {
  const { sim } = game;
  return (
    <>
      {sim && ui.modal === 'question' && <QuestionDialog sim={sim} />}
      {sim && ui.modal === 'charter' && <CharterDialog sim={sim} />}
      {sim && ui.modal === 'won' && <WonDialog sim={sim} />}
      {sim?.s.over && <OverDialog sim={sim} />}
      {ui.modal === 'settings' && <SettingsDialog />}
      {ui.modal === 'help' && <HelpDialog />}
      <ConfirmDialog />
    </>
  );
}
