/** The dialogs: confirm, settings and save tools, help and the away report. */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { game } from '../../app/game';
import { setUi, toast, ui } from '../../app/store';
import { unlockAudio } from '../../audio/context';
import { MORT, regionDef } from '../../data';
import { importCode } from '../../sim/save';
import { clock, num } from '../hooks';
import { Badge, type BadgeName } from '../art/Badge';
import { Print } from '../art/Textures';
import { Bust, Gold } from '../bits';
import { Icon } from '../Icon';
import { Banner } from '../map/Banner';
import { homeNow } from '../map/Home';
import { pushModal } from '../modalStack';

interface ModalProps {
  title: string;
  children: ComponentChildren;
  onClose?: () => void;
  /** What goes across the top, above the title. */
  picture?: 'night' | 'throne';
}

export function Modal({ title, children, onClose, picture }: ModalProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  // The entry keeps pointing at the latest onClose, so Escape always runs the current one.
  const entry = useRef<{ close?: () => void }>({});
  entry.current.close = onClose;
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('button, [href], input, select, textarea');
    el?.focus();
    return pushModal(entry.current);
  }, []);
  return (
    <div class="modal-back" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} class="modal" role="dialog" aria-modal="true" aria-label={title}>
        {picture && <Banner page={picture} {...homeNow(game.sim)} />}
        <header class="modal-head">
          <Print weave="check" scale={2} />
          <h2>{title}</h2>
          {onClose && (
            <button type="button" class="round" onClick={onClose} aria-label="Close">
              <Icon name="close" size={16} />
            </button>
          )}
        </header>
        <div class="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog() {
  const c = ui.confirm;
  if (!c) return null;
  const close = (): void => setUi({ confirm: null });
  return (
    <Modal title={c.title} onClose={close}>
      <div class="asked">
        <Bust art={MORT} size={76} />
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

function SaveTools() {
  const [code, setCode] = useState('');
  const [paste, setPaste] = useState('');
  const [error, setError] = useState('');
  return (
    <div class="save-tools">
      <h3>Save tools</h3>
      <p class="muted small">The game saves itself every 20 seconds and when you close it. A save code is the whole game as text.</p>
      <div class="row-actions">
        <button
          type="button"
          class="btn btn-plain"
          disabled={!game.sim}
          onClick={() => {
            const text = game.exportSave();
            setCode(text);
            navigator.clipboard?.writeText(text).then(
              () => toast('info', 'Save code copied', 'Paste it somewhere safe.'),
              () => undefined,
            );
          }}
        >
          Export save code
        </button>
      </div>
      {code && <textarea class="code" readOnly value={code} rows={3} onFocus={(e) => (e.target as HTMLTextAreaElement).select()} aria-label="Your save code" />}
      <label class="field">
        <span>Import a save code</span>
        <textarea class="code" rows={2} value={paste} onInput={(e) => setPaste((e.target as HTMLTextAreaElement).value)} placeholder="DL2:…" />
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
              what = `It has ${num(state.run.gold)} gold.`;
              setError('');
            } catch (e) {
              setError(e instanceof Error ? e.message : 'That save code didn’t work.');
              return;
            }
            setUi({
              confirm: {
                title: 'Replace your game?',
                text: `The pasted save replaces the one you’re playing now. ${what}`,
                yes: 'Import',
                danger: true,
                run: () => {
                  game.importSave(paste);
                  setPaste('');
                  setUi({ modal: null });
                  toast('info', 'Save imported', 'Welcome back.');
                },
              },
            });
          }}
        >
          Import
        </button>
        <button
          type="button"
          class="btn btn-plain"
          disabled={!game.hasBackup()}
          title="The game keeps one older copy of itself: from before you last abdicated or imported, or about ten minutes back."
          onClick={() =>
            setUi({
              confirm: {
                title: 'Restore the backup?',
                text: 'The game you’re playing becomes the backup, so restoring again brings it back.',
                yes: 'Restore',
                run: () => {
                  try {
                    game.restoreBackup();
                    setUi({ modal: null });
                    toast('info', 'Backup restored', 'As you were.');
                  } catch (e) {
                    setError(e instanceof Error ? e.message : 'That backup wouldn’t open.');
                  }
                },
              },
            })
          }
        >
          Restore backup
        </button>
        <button
          type="button"
          class="btn btn-danger"
          onClick={() =>
            setUi({
              confirm: {
                title: 'Delete everything?',
                text: 'This wipes your inn and everything in it. It can’t be undone.',
                yes: 'Delete everything',
                danger: true,
                run: () => game.hardReset(),
              },
            })
          }
        >
          Hard reset
        </button>
      </div>
    </div>
  );
}

export function SettingsDialog() {
  const s = game.settings;
  return (
    <Modal title="Settings" onClose={() => setUi({ modal: null })}>
      <label class="toggle">
        <input
          type="checkbox"
          checked={s.sound}
          onChange={(e) => {
            game.updateSettings({ sound: (e.target as HTMLInputElement).checked });
            unlockAudio();
          }}
        />
        <span>Sound effects</span>
      </label>
      <label class="field">
        <span>Effects volume</span>
        <input type="range" min={0} max={1} step={0.05} value={s.volume} disabled={!s.sound} onInput={(e) => game.updateSettings({ volume: Number((e.target as HTMLInputElement).value) })} />
      </label>
      <label class="toggle">
        <input
          type="checkbox"
          checked={s.music}
          onChange={(e) => {
            game.updateSettings({ music: (e.target as HTMLInputElement).checked });
            unlockAudio();
          }}
        />
        <span>Music</span>
      </label>
      <label class="field">
        <span>Music volume</span>
        <input type="range" min={0} max={1} step={0.05} value={s.musicVolume} disabled={!s.music} onInput={(e) => game.updateSettings({ musicVolume: Number((e.target as HTMLInputElement).value) })} />
      </label>
      <label class="toggle">
        <input type="checkbox" checked={s.numbers === 'scientific'} onChange={(e) => game.updateSettings({ numbers: (e.target as HTMLInputElement).checked ? 'scientific' : 'short' })} />
        <span>Scientific numbers (1.5e6 instead of 1.50M)</span>
      </label>
      <label class="toggle">
        <input type="checkbox" checked={s.motion === 'reduced'} onChange={(e) => game.updateSettings({ motion: (e.target as HTMLInputElement).checked ? 'reduced' : 'auto' })} />
        <span>Reduce motion</span>
      </label>
      <SaveTools />
      {game.sim && (
        <div class="row-actions">
          <button
            type="button"
            class="btn btn-plain"
            onClick={() => {
              setUi({ modal: null });
              game.quit();
            }}
          >
            Save and quit to the title screen
          </button>
        </div>
      )}
      {game.saveFailed && <p class="error">The browser refused the last save. Export a save code to be safe.</p>}
    </Modal>
  );
}

const SHORTCUTS: [string, string][] = [
  ['1 – 6', 'Tap a business or floor'],
  ['T', 'Next tab'],
  ['B', 'Change how many you buy'],
  ['M', 'Home or the whole kingdom'],
  ['Esc', 'Close a dialog'],
  ['?', 'This help'],
];

const RULES: [badge: BadgeName, about: string, text: string][] = [
  ['coin', 'Tap', 'a business to make it pay. Tapping a bar that’s already filling hurries it.'],
  ['inn', 'Buy more', 'of it and each cycle pays more.'],
  ['house', 'Milestones', 'at 10, 25, 50, 100 and every 50 after take turns doubling speed and profit. Each one puts a house on the deed, and every fifth a hotel. Reach one with every business for a bonus on the whole inn, or the whole town.'],
  ['letter', 'Managers', 'run a business for you, including while you’re away.'],
  ['goal', 'Stewards', 'buy levels for you once every business in a district has a manager. Late on, they leave most of what comes in for you to save. Tap one to pause.'],
  ['town', 'The Town', 'earns far more than the inn, and every building there also raises what the inn pays.'],
  ['guild', 'The Guild’s', 'adventurers run errands for gold, and each one adds Might.'],
  ['dungeon', 'The Dungeon’s', 'floors only pay while a quest is posted. A public quest earns Renown, brings the inn custom and leaves gear for the smithy. Sending the guild pays more, but ties up Might until they’re back. More Renown means more quests at once.'],
  ['rivals', 'Rivals', 'sell regions on your border, and each one is a permanent bonus. Most want undercutting first: start a price war, wait, then buy. Taking everything one rival has doubles all you earn.'],
  ['war', 'War', 'takes a bordering region for far less gold, if your guild wins. Charge beats Sneak, Sneak beats Siege, Siege beats Charge. Wars bring raids: give orders before they land. Nobody raids while you’re away, and home can’t be taken.'],
  ['crown', 'Abdicate', 'from the crown button once a reign slows down. You start again, but Crowns raise all you earn and buy perks, so the next reign goes further. Holding the whole map wins.'],
];

export function HelpDialog() {
  return (
    <Modal title="How it works" onClose={() => setUi({ modal: null })}>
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
      <table class="keys">
        <tbody>
          {SHORTCUTS.map(([k, v]) => (
            <tr key={k}>
              <th>
                <kbd>{k}</kbd>
              </th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}

export function AwayDialog() {
  const r = game.away;
  if (!r) return null;
  const close = (): void => {
    game.away = null;
    game.notify();
  };
  return (
    <Modal title="While you were away" picture="night" onClose={close}>
      <p>
        You were gone for {clock(r.away)}.{' '}
        {r.counted < r.away - 1 ? `The staff kept going for ${clock(r.counted)}, then went home.` : 'The staff kept going the whole time.'} Unsupervised,
        they manage {Math.round(r.rate * 100)}%.
      </p>
      <p class="away-gold">
        <Gold n={r.gold} sign="+" />
      </p>
      {r.renown >= 1 && <p>Quests earned {num(Math.floor(r.renown))} Renown.</p>}
      {r.taken.length > 0 && <p>Your army took {r.taken.map((id) => regionDef(id).name).join(', ')}.</p>}
      {r.willing.length > 0 && <p>{r.willing.map((id) => regionDef(id).name).join(', ')} will sell to you now.</p>}
      <div class="row-actions end">
        <button type="button" class="btn btn-gold" onClick={close}>
          Collect
        </button>
      </div>
    </Modal>
  );
}
