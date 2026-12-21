/** The everyday dialogs: confirm, settings and save tools, help, letters and the away report. */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { B, eventDef } from '../../data';
import { game } from '../../app/game';
import { setUi, toast, ui } from '../../app/store';
import { choiceCost } from '../../sim/letters';
import { importCode } from '../../sim/save';
import { Buy, Sprite } from '../bits';
import { pushModal } from '../modalStack';
import { act } from '../control';
import { clock, gold, num } from '../hooks';
import { Icon } from '../Icon';

export function Modal({ title, children, onClose, wide = false, kind = '' }: { title: string; children: ComponentChildren; onClose?: () => void; wide?: boolean; kind?: string }) {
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
      <div ref={ref} class={`modal ${wide ? 'wide' : ''} ${kind}`} role="dialog" aria-modal="true" aria-label={title}>
        <header class="modal-head">
          <h2>{title}</h2>
          {onClose && (
            <button type="button" class="chip close" onClick={onClose} aria-label="Close">
              <Icon name="close" size={13} />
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
    <Modal title={c.title} onClose={close} kind="confirm">
      <p>{c.text}</p>
      <div class="row-actions end">
        <button type="button" class="btn btn-plain" onClick={close}>
          Cancel
        </button>
        <button
          type="button"
          class={`btn ${c.danger ? 'btn-danger' : 'btn-primary'}`}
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
      <p class="muted small">The game saves itself every 20 seconds and when you close the tab. A save code is the whole game as text: keep it somewhere safe, or move it to another browser.</p>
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
      {code && <textarea class="code" readOnly value={code} rows={4} onFocus={(e) => (e.target as HTMLTextAreaElement).select()} aria-label="Your save code" />}
      <label class="field">
        <span>Import a save code</span>
        <textarea class="code" rows={3} value={paste} onInput={(e) => setPaste((e.target as HTMLTextAreaElement).value)} placeholder="DL1:…" />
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
              what = `It’s ${state.meta.between ? 'between buildings' : `“${state.run.name}”`}, building ${state.meta.runs.length + 1}, with ${gold(state.run.gold)}.`;
              setError('');
            } catch (e) {
              setError(e instanceof Error ? e.message : 'That save code didn’t work.');
              return;
            }
            setUi({
              confirm: {
                title: 'Replace your game?',
                text: `The pasted save replaces the one you’re playing now. ${what} Export your current save first if you might want it back.`,
                yes: 'Import',
                danger: true,
                run: () => {
                  try {
                    game.importSave(paste);
                    setPaste('');
                    setError('');
                    setUi({ modal: null, floor: 0, cell: -1, tool: null });
                    toast('info', 'Save imported', 'Welcome back.');
                  } catch (e) {
                    setError(e instanceof Error ? e.message : 'That save code didn’t work.');
                  }
                },
              },
            });
          }}
        >
          Import
        </button>
        <button
          type="button"
          class="btn btn-danger"
          onClick={() =>
            setUi({
              confirm: {
                title: 'Delete everything?',
                text: 'This wipes your dungeon, your Deeds, your achievements and your collections. It can’t be undone. Export a save code first if you might want any of it.',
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
      <div class="settings">
        <label class="toggle">
          <input type="checkbox" checked={s.sound} onChange={(e) => game.updateSettings({ sound: (e.target as HTMLInputElement).checked })} />
          <span>Sound effects</span>
        </label>
        <label class="field">
          <span>Volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={s.volume}
            disabled={!s.sound}
            onInput={(e) => game.updateSettings({ volume: Number((e.target as HTMLInputElement).value) })}
          />
        </label>
        <fieldset class="field">
          <legend>Big numbers</legend>
          <label class="radio">
            <input type="radio" name="numbers" checked={s.numbers === 'short'} onChange={() => game.updateSettings({ numbers: 'short' })} />
            <span>Short (1.5K, 2.3M, 4.1B)</span>
          </label>
          <label class="radio">
            <input type="radio" name="numbers" checked={s.numbers === 'scientific'} onChange={() => game.updateSettings({ numbers: 'scientific' })} />
            <span>Scientific (1.5e3, 2.3e6)</span>
          </label>
        </fieldset>
        <fieldset class="field">
          <legend>Motion</legend>
          {(['auto', 'reduced', 'full'] as const).map((m) => (
            <label key={m} class="radio">
              <input type="radio" name="motion" checked={s.motion === m} onChange={() => game.updateSettings({ motion: m })} />
              <span>{m === 'auto' ? 'Follow my system setting' : m === 'reduced' ? 'Reduced: no shaking, fewer particles' : 'Full: shake the screen'}</span>
            </label>
          ))}
        </fieldset>
        <label class="toggle">
          <input type="checkbox" checked={s.tips} onChange={(e) => game.updateSettings({ tips: (e.target as HTMLInputElement).checked })} />
          <span>Show Mort’s tips</span>
        </label>
        <SaveTools />
        {game.sim && (
          <div class="row-actions">
            <button
              type="button"
              class="btn btn-plain"
              onClick={() => {
                setUi({ modal: null, cell: -1, tool: null });
                game.quit();
              }}
            >
              Save and quit to the title screen
            </button>
          </div>
        )}
        {game.saveFailed && <p class="error">The browser refused the last save. Private browsing or a full disk can do that. Export a save code to be safe.</p>}
      </div>
    </Modal>
  );
}

const SHORTCUTS: [string, string][] = [
  ['Space', 'Pause or play'],
  ['1, 2, 3', 'Speed 1×, 2×, 4× (once unlocked)'],
  ['Enter', 'Open the gates'],
  ['B T S U G L C', 'Build, Tenants, Shop, Upgrades, Guild Board, Ledger, Collections'],
  ['Page Up / Page Down', 'Floor up or down (also Shift + arrows)'],
  ['Esc', 'Put down the tool, close a dialog, deselect'],
  ['?', 'This help'],
];

export function HelpDialog() {
  return (
    <Modal title="How it works" onClose={() => setUi({ modal: null })} wide>
      <div class="help">
        <p>
          You own a dungeon. <b>Heroes</b> are your customers: they queue at the gate, pay to get in, buy gear at your counter and go looking for loot.
          <b> Tenants</b> are monsters who rent your lairs and pay you out of what they take from heroes. <b>Traps</b> are fixtures: everything they kill for is
          yours.
        </p>
        <ul>
          <li>
            <b>Dead heroes pay in gold.</b> Their purses and their gear stay behind. Sell the gear again: it usually comes back.
          </li>
          <li>
            <b>Survivors pay in fame.</b> Fame brings richer, tougher heroes and opens deeper floors.
          </li>
          <li>
            <b>Buzz</b> in the top bar shows how deadly you look. Too safe or too deadly and the queue dries up. Aim for the sweet spot.
          </li>
          <li>
            <b>Kevin</b> comes back stronger every visit. When he becomes a Legend and clears your deepest floor, you’re evicted and start again with Deeds to
            spend.
          </li>
        </ul>
        <p class="muted">Hover or tap any number for where it comes from.</p>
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
      </div>
    </Modal>
  );
}

export function LetterDialog() {
  const sim = game.sim!;
  const ev = sim.s.run.event;
  if (!ev || ui.letterLater === ev.id) return null;
  const def = eventDef(ev.id);
  const left = Math.max(0, (ev.ends - sim.s.tick) / B.TPS);
  return (
    <Modal title={def.title} onClose={() => setUi({ letterLater: ev.id })} kind="letter">
      <div class="letter-from muted small">From: {def.from}</div>
      <p class="letter-body">{def.body}</p>
      <div class="letter-choices">
        {def.choices.map((c, i) => {
          const cost = choiceCost(sim, c);
          const why = sim.s.run.gold < cost ? 'You can’t afford that.' : sim.s.run.favours < (c.costFavours ?? 0) ? 'You don’t have enough Favours.' : '';
          return (
            <Buy key={i} kind={i === def.fallback ? 'plain' : 'primary'} cost={cost} costLabel={c.costFavours ? `${c.costFavours} favours` : undefined} why={why} onClick={() => act({ do: 'answer', choice: i })}>
              <span class="choice">
                <span class="choice-label">{c.label}</span>
                <span class="choice-hint">{c.hint}</span>
              </span>
            </Buy>
          );
        })}
      </div>
      <p class="muted small">
        If you don’t answer within {clock(left)}, Mort will pick “{def.choices[def.fallback]!.label}”.
      </p>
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
  const capped = r.counted < r.away - 1;
  return (
    <Modal title="While you were away" onClose={close} kind="away">
      <p>
        You were gone for {clock(r.away)}.{' '}
        {capped ? `The building kept going for ${clock(r.counted)}, then everyone went home.` : 'The building kept going the whole time.'} The staff work at{' '}
        {Math.round(r.rate * 100)}% when you’re not watching.
      </p>
      <dl class="stats away-stats">
        <div>
          <dt>Gold earned</dt>
          <dd class="gain">+{gold(r.gold)}</dd>
        </div>
        <div>
          <dt>Gold spent</dt>
          <dd class="loss">−{gold(r.spent)}</dd>
        </div>
        <div>
          <dt>Fame</dt>
          <dd>+{num(r.fame)}</dd>
        </div>
        <div>
          <dt>Parties</dt>
          <dd>{num(r.raids)}</dd>
        </div>
        <div>
          <dt>Heroes lost</dt>
          <dd>{num(r.kills)}</dd>
        </div>
        <div>
          <dt>Survivors</dt>
          <dd>{num(r.survivors)}</dd>
        </div>
        <div>
          <dt>Gear recovered</dt>
          <dd>{num(r.gear)}</dd>
        </div>
        {r.stolen > 0 && (
          <div>
            <dt>Loot pocketed by heroes</dt>
            <dd class="loss">{gold(r.stolen)}</dd>
          </div>
        )}
      </dl>
      {r.legendTo > r.legendFrom && (
        <p>
          <Sprite id="hero.legend" size={32} /> Kevin went from level {r.legendFrom} to {r.legendTo}.
        </p>
      )}
      {r.movedOut > 0 && <p>{r.movedOut === 1 ? 'A tenant moved out.' : `${r.movedOut} tenants moved out.`}</p>}
      {r.news.length > 0 && (
        <ul class="away-news">
          {r.news.slice(0, 6).map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
      <div class="row-actions end">
        <button type="button" class="btn btn-primary" onClick={close}>
          Back to work
        </button>
      </div>
    </Modal>
  );
}
