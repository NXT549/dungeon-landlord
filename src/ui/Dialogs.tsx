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
import { dayOf, inDays, levy, lower, netWorth, num, plural, yearOf, type Sim } from '../sim';
import { importCode } from '../sim/save';
import { Away, Bust, Marks } from './bits';
import { act, eventBadge, eventText } from './control';
import { Icon } from './Icon';
import { dateText, whole } from './say';
import { TABS } from './tabs';

interface ModalProps {
  title: string;
  children: ComponentChildren;
  onClose?: () => void;
  badge?: BadgeName;
}

function Modal({ title, children, onClose, badge }: ModalProps) {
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
      <div ref={ref} class="modal" role="dialog" aria-modal="true" aria-label={title} onKeyDown={onKeyDown}>
        <header class="modal-head">
          {badge && <Badge name={badge} size={34} />}
          <h2>{title}</h2>
          {onClose && (
            <button type="button" class="quiet" onClick={onClose} aria-label="Close" title="Close (Esc)">
              <Icon name="close" size={18} />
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
      <div class="buttons end">
        <button type="button" class="btn btn-plain" onClick={close}>
          Cancel
        </button>
        <button
          type="button"
          class={`btn ${c.danger ? 'btn-danger' : 'btn-main'}`}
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
      <p>{eventText(def.text, { town: about?.town })}</p>
      <div class="choices">
        {def.choices.map((c, i) => (
          <button
            key={c.label}
            type="button"
            class="choice"
            onClick={() => {
              shut();
              act({ t: 'answer', choice: i });
            }}
          >
            <b>
              {c.label}
              {c.then?.levy !== undefined && <Marks>{num(levy(sim, c.then.levy))}</Marks>}
            </b>
            <small>{c.text}</small>
          </button>
        ))}
      </div>
      <p class="soft">
        You can close this and think about it. If nobody’s heard from you in {inDays(sim, q.until)}, it’s “{lower(def.choices[0].label)}”.
      </p>
    </Modal>
  );
}

function CharterDialog({ sim }: { sim: Sim }) {
  const { rank, name } = sim.s;
  const c = CHARTERS[rank]!;
  return (
    <Modal title={c.name} badge="crown" onClose={shut}>
      <CharterPicture rank={rank} />
      <p>{c.text}</p>
      <p>
        <b>{name} can now have:</b>
      </p>
      <ul class="gives">
        {c.gives.map((g) => (
          <li key={g}>
            <Icon name="check" size={14} />
            <span>{g}</span>
          </li>
        ))}
      </ul>
      <div class="buttons end">
        <button type="button" class="btn btn-main" onClick={shut}>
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
    <Modal title={prince ? 'A Merchant Prince' : 'The freehold is yours'} badge={prince ? 'ring' : 'key'} onClose={shut}>
      <CharterPicture rank={CHARTERS.length - 1} />
      <p>
        {prince
          ? `${sim.s.name} is worth more than the Crown is, which the Crown has noticed. You’re to be called a Merchant Prince. There’s a hat.`
          : `The King has signed, and nobody can put your rent up but you. ${sim.s.name} is yours outright: the hills, the mere, the sheep, and the drains.`}
      </p>
      <Score sim={sim} />
      <div class="buttons end">
        <button type="button" class="btn btn-plain" onClick={leave}>
          Back to the title
        </button>
        <button type="button" class="btn btn-main" data-first onClick={shut}>
          Keep playing
        </button>
      </div>
    </Modal>
  );
}

function OverDialog({ sim }: { sim: Sim }) {
  const broke = sim.s.over === 'broke';
  return (
    <Modal title={broke ? 'The lease is up' : 'Nobody lives here'} badge="trouble">
      <div class="asked">
        <Bust art={STEWARD} size={76} />
        <p>
          {broke
            ? `The treasury was empty for ${B.GRACE} days, so the Crown has taken the island back. A man has been to count the spoons. I’ve told him there were more.`
            : `The last settler has gone, and left the gate open. An island with nobody on it is just a rock with a Hall. The Crown has it back.`}
        </p>
      </div>
      <Score sim={sim} />
      <div class="buttons end">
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
        <button type="button" class="btn btn-main" onClick={leave}>
          Try another island
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
// Things that shouldn't happen
// ---------------------------------------------------------------------------------------------

/** Puts the save on the clipboard, if the browser will let it. */
function copyCode(): string {
  const text = game.exportSave();
  navigator.clipboard?.writeText(text).then(
    () => notice('good', 'letter', 'Save code copied', 'Paste it somewhere safe.'),
    () => undefined,
  );
  return text;
}

/** A rule threw. The game is back where it last made sense: see `safely` in game.ts. */
function FaultDialog({ what, lost }: { what: string; lost: number | null }) {
  const [code, setCode] = useState('');
  const done = (): void => {
    game.fault = null;
    tidyUi();
  };
  return (
    <Modal title="Something’s gone wrong" badge="trouble">
      <div class="asked">
        <Bust art={STEWARD} size={76} />
        <p>
          That’s the game’s fault, not yours.{' '}
          {lost === null
            ? 'There was no copy of the colony that would open, so we’re back at the title. '
            : `I’ve stopped the clock and put everything back as it was ${lost < 2 ? 'a moment' : plural(lost, 'second')} ago. `}
          If it does it again, {lost === null ? '' : 'a save code and '}the words below are what somebody would need to mend it.
        </p>
      </div>
      <p class="soft">{what}</p>
      {code && <textarea class="code" readOnly value={code} rows={3} onFocus={(e) => e.currentTarget.select()} aria-label="Your save code" />}
      <div class="buttons end">
        {lost !== null && (
          <button type="button" class="btn btn-plain" onClick={() => setCode(copyCode())}>
            Copy save code
          </button>
        )}
        <button type="button" class="btn btn-main" data-first onClick={done}>
          Carry on
        </button>
      </div>
    </Modal>
  );
}

/** The same game is open somewhere else, and two windows would take turns to save over each other. */
function ElsewhereDialog({ sim }: { sim: Sim }) {
  return (
    <Modal title="Open in another window" badge="house">
      <div class="asked">
        <Bust art={STEWARD} size={76} />
        <p>Somebody’s opened a game in another window, so {sim.s.name} is standing still in this one. We can’t both keep the books.</p>
      </div>
      <div class="buttons end">
        <button type="button" class="btn btn-plain" onClick={leave}>
          Back to the title
        </button>
        <button
          type="button"
          class="btn btn-main"
          data-first
          onClick={() => {
            try {
              game.takeBack();
              tidyUi();
            } catch (e) {
              notice('error', 'trouble', message(e, 'That save wouldn’t open.'));
            }
          }}
        >
          Play here instead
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
      <p>The game saves itself every 20 seconds and whenever you close it. A save code is the whole colony as text, for keeping or for moving to another machine.</p>
      <div class="buttons">
        <button
          type="button"
          class="btn btn-plain"
          disabled={!game.sim}
          onClick={() => setCode(copyCode())}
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
      <div class="buttons">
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
      <div class="buttons">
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

const Check = ({ on, set, children }: { on: boolean; set: (on: boolean) => void; children: string }) => (
  <label>
    <input
      type="checkbox"
      checked={on}
      onChange={(e) => {
        set(e.currentTarget.checked);
        unlockAudio();
      }}
    />
    {children}
  </label>
);

/** On or off, and if it's on, how loud. */
const Level = ({ name, on, set, loud, turn }: { name: string; on: boolean; set: (on: boolean) => void; loud: number; turn: (n: number) => void }) => (
  <div class="level">
    <Check on={on} set={set}>
      {name}
    </Check>
    {on && <input type="range" aria-label={`${name}: how loud`} min={0} max={1} step={0.05} value={loud} onInput={(e) => turn(Number(e.currentTarget.value))} />}
  </div>
);

function SettingsDialog() {
  const s = game.settings;
  const { sim } = game;
  return (
    <Modal title="Settings" onClose={shut}>
      <div class="buttons">
        <button type="button" class="btn btn-plain" onClick={() => setUi({ modal: 'help' })}>
          How it works
        </button>
        {sim && (
          <button type="button" class="btn btn-plain" onClick={leave}>
            Save and quit
          </button>
        )}
      </div>
      <Level name="Sounds" on={s.sound} set={(sound) => game.updateSettings({ sound })} loud={s.volume} turn={(volume) => game.updateSettings({ volume })} />
      <Level name="Music" on={s.music} set={(music) => game.updateSettings({ music })} loud={s.musicVolume} turn={(musicVolume) => game.updateSettings({ musicVolume })} />
      <div class="level">
        <Check on={s.motion === 'reduced'} set={(on) => game.updateSettings({ motion: on ? 'reduced' : 'auto' })}>
          Keep the board still
        </Check>
      </div>
      {sim && (
        <label class="field">
          <span>What the colony’s called</span>
          <input type="text" class="text" maxLength={24} value={sim.s.name} onChange={(e) => act({ t: 'rename', name: e.currentTarget.value })} />
        </label>
      )}
      {game.saveFailed && <p class="error">The browser refused the last save. Copy a save code, to be safe.</p>}
      <Away name="Save codes and backups">{() => <SaveTools />}</Away>
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
// How it works
// ---------------------------------------------------------------------------------------------

const RULES: [badge: BadgeName, about: string, text: string][] = [
  ['key', 'You lease an island', 'from the Crown. Grow the colony, stay solvent, and buy the island outright with a Royal Charter.'],
  ['build', 'Build', 'on the hexes in your lease. Where a thing goes matters, and the figures on the board say how much. To buy more land, press some just outside the white line.'],
  ['people', 'Settlers', 'come for beds, wages and work, and leave if they’re miserable. They find their own jobs. You say how many each place gets.'],
  ['food', 'Every evening', 'they’re paid, and buy a meal and some firewood from your stores. In winter they burn eight times what they do in summer.'],
  ['sun', 'Seasons', 'matter. Grain grows from spring to autumn, wool comes in spring, and winter days are short.'],
  ['trade', 'Prices', 'answer supply and demand. Whatever you sell gets cheaper, and takes days to recover. What’s cheap here is dear in another town.'],
  ['crown', 'The Crown', 'sends contracts, collects dues every season, and grants charters. Each charter allows better buildings.'],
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
    <Modal title="How it works" onClose={shut}>
      <ul class="help">
        {RULES.map(([badge, about, text]) => (
          <li key={about}>
            <Badge name={badge} size={34} />
            <span>
              <b>{about}</b> {text}
            </span>
          </li>
        ))}
      </ul>
      <p>Press any figure, or point at it, and it’ll say where it came from.</p>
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
      {game.fault && <FaultDialog {...game.fault} />}
      {sim && game.elsewhere && <ElsewhereDialog sim={sim} />}
    </>
  );
}
