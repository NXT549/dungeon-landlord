/** The dialogs: somebody at the door, a new charter, a liberty to claim, the end of the game, settings and saving, and how it works. */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { game } from '../app/game';
import { pushModal } from '../app/modals';
import { notice, setUi, tidyUi, ui, type Ui } from '../app/store';
import { unlockAudio } from '../audio/context';
import { B, CALLERS, CHARTERS, LEASES, LIBERTY_LIST } from '../data';
import { Badge, type BadgeName } from '../render/art/Badge';
import { STEWARD } from '../render/art/cast';
import { CharterPicture } from '../render/charters';
import {
  answers, callerAt, dayOf, foremost, inDays, lower, netWorth, num, owed, plural, sentence, silent, spoken, yearOf,
  type Answer, type Caller, type Sim, type Upshot,
} from '../sim';
import { importCode } from '../sim/save';
import { Away, Bust, Cost, faceOf } from './bits';
import { act, showIn } from './control';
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

/** What comes of an answer: always, or so much of the time. */
function comes({ odds, then, or }: Answer): string {
  const say = (list: readonly Upshot[]): string => list.map((u) => u.text).join('. ') || 'Nothing else';
  if (odds === 1) return `${say(then)}.`;
  return `${odds === 0.5 ? 'Half the time' : `${Math.round(odds * 100)}% of the time`}: ${say(then)}. Otherwise: ${say(or)}.`;
}

/** Somebody at the door, and everything they could be told. */
function Asking({ sim, c }: { sim: Sim; c: Caller }) {
  const list = answers(sim, c);
  const silence = list.find((a) => a.n === silent(c)) ?? list.at(-1)!;
  return (
    <Modal title={spoken(CALLERS[c.id].name, c)} onClose={shut}>
      {/* The keyboard starts here and not on an answer: whoever's pressing Space to stop the clock hasn't decided anything. */}
      <div class="asked" data-first tabIndex={-1}>
        <Bust art={faceOf(sim, c)} size={96} />
        <p>{spoken(CALLERS[c.id].text, c)}</p>
      </div>
      <div class="choices">
        {list.map((a) => (
          <button key={a.n} type="button" class={`choice ${a.can.ok ? '' : 'cannot'}`} onClick={() => act({ t: 'answer', who: c.id, choice: a.n })}>
            <b>
              {spoken(a.def.label, c)}
              <Cost sim={sim} price={a.price} />
            </b>
            <small>{spoken(a.def.text, c)}</small>
            <small class="comes">{comes(a)}</small>
            {!a.can.ok && <small class="wont">{a.can.why}</small>}
          </button>
        ))}
      </div>
      <p class="soft">
        You can close this and think about it. They’ll wait {inDays(sim, c.until)}, and after that it’s “{lower(spoken(silence.def.label, c))}”.
      </p>
    </Modal>
  );
}

const TONES = { good: 'check', bad: 'close', mixed: 'go' } as const;
const TONE_WORDS = { good: 'Good', bad: 'Bad', mixed: 'Hard to say' } as const;

/** What they said to that, and what came of it. */
function Answered({ sim, e }: { sim: Sim; e: NonNullable<Ui['said']> }) {
  const next = foremost(sim);
  return (
    <Modal title={spoken(CALLERS[e.id].name, e)} onClose={shut}>
      <div class="asked">
        <Bust art={faceOf(sim, e)} size={96} />
        <p>{e.says}</p>
      </div>
      {e.upshots.length > 0 && (
        <ul class="gives upshots">
          {e.upshots.map((u) => (
            <li key={u.text} class={u.tone}>
              <Icon name={TONES[u.tone]} size={14} />
              <span>
                <span class="sr">{TONE_WORDS[u.tone]}: </span>
                {u.text}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div class="buttons end">
        <button type="button" class="btn btn-main" data-first onClick={() => (next ? showIn(next.id) : shut())}>
          {next ? 'Who’s next?' : 'Very good'}
        </button>
      </div>
    </Modal>
  );
}

function CallerDialog({ sim }: { sim: Sim }) {
  const { said } = ui;
  const c = (ui.caller && callerAt(sim, ui.caller)) || foremost(sim);
  // They may have given up, or been answered, since it was opened.
  const gone = !said && !c;
  useEffect(() => {
    if (gone) shut();
  }, [gone]);
  if (said) return <Answered key={`said ${said.id}`} sim={sim} e={said} />;
  return c ? <Asking key={c.id} sim={sim} c={c} /> : null;
}

/** The three that came with a charter. One's yours, and the other two are nobody's fault but yours. */
function LibertyDialog({ sim }: { sim: Sim }) {
  const rank = owed(sim);
  useEffect(() => {
    if (rank === null) shut();
  }, [rank]);
  if (rank === null) return null;
  return (
    <Modal key={rank} title="Claim a liberty" badge="key" onClose={shut}>
      <p>Your {lower(CHARTERS[rank]!.name)} comes with one of these, and it’s for good. The other two go to somebody else.</p>
      <div class="choices">
        {LIBERTY_LIST.filter((l) => l.rank === rank).map((l) => (
          <button key={l.id} type="button" class="choice" onClick={() => act({ t: 'liberty', id: l.id })}>
            <b>{l.name}</b>
            <small>{l.text}</small>
            <small class="comes">{sentence(l.effects)}</small>
          </button>
        ))}
      </div>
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
        <button type="button" class="btn btn-main" onClick={() => setUi({ modal: owed(sim) === null ? null : 'liberty' })}>
          {owed(sim) === null ? 'Very good' : 'Claim a liberty'}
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
  ['people', 'Settlers', 'come for beds, wages and work, and leave if they’re miserable. They find their own jobs, and every evening they buy a meal and some firewood from your stores.'],
  ['sun', 'Seasons', 'matter. Grain grows from spring to autumn, wool comes in spring, and in winter people burn eight times the firewood they do in summer.'],
  ['letter', 'People come to the door', 'wanting an answer. Each one says what it costs and what comes of it. They’ll wait a few days, and then answer for you.'],
  ['trade', 'Prices', 'answer supply and demand. Whatever you sell gets cheaper, and takes days to recover. What’s cheap here is dear in another town.'],
  ['crown', 'The Crown', 'sends contracts, collects dues every season, and grants charters. Each brings better buildings, a liberty to claim, and a seat at the Hall for somebody useful.'],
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
      {sim && ui.modal === 'caller' && <CallerDialog sim={sim} />}
      {sim && ui.modal === 'charter' && <CharterDialog sim={sim} />}
      {sim && ui.modal === 'liberty' && <LibertyDialog sim={sim} />}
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
