/** Only with ?debug=1. Everything goes through the same actions as the game, via `cheat`. */
import { useState } from 'preact/hooks';
import { EVENTS } from '../../data';
import { game } from '../../app/game';
import { setUi, toast } from '../../app/store';
import type { Cheat } from '../../sim/actions';
import { act } from '../control';
import { clock } from '../hooks';
import { Modal } from './Dialogs';

export function DebugDialog() {
  const [letter, setLetter] = useState('');
  const cheat = (what: Cheat, n?: number, id?: string): void => void act({ do: 'cheat', what, n, id });
  const skip = (seconds: number): void => {
    const t0 = performance.now();
    const r = game.catchUp(seconds);
    const ms = performance.now() - t0;
    toast('info', `Skipped ${clock(seconds)}`, r ? `${r.raids} parties, took ${Math.round(ms)} ms` : 'Nothing to skip.', 6);
  };
  return (
    <Modal title="Debug" onClose={() => setUi({ modal: null })} wide>
      <div class="debug">
        <h3>Resources</h3>
        <div class="row-actions">
          <button type="button" class="btn btn-plain" onClick={() => cheat('gold', 1000)}>+1K gold</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('gold', 1e6)}>+1M gold</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('gold', 1e9)}>+1B gold</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('fame', 50)}>+50 fame</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('fame', 1000)}>+1K fame</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('favours', 5)}>+5 favours</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('deeds', 50)}>+50 Deeds</button>
        </div>
        <h3>Time</h3>
        <div class="row-actions">
          <button type="button" class="btn btn-plain" onClick={() => skip(60)}>Skip 1 min</button>
          <button type="button" class="btn btn-plain" onClick={() => skip(600)}>Skip 10 min</button>
          <button type="button" class="btn btn-plain" onClick={() => skip(3600)}>Skip 1 h</button>
          <button type="button" class="btn btn-plain" onClick={() => skip(12 * 3600)}>Skip 12 h</button>
        </div>
        <p class="muted small">Skipping runs the offline catch-up, so it pays at the offline rate and stops at the offline cap.</p>
        <h3>Visitors</h3>
        <div class="row-actions">
          <button type="button" class="btn btn-plain" onClick={() => cheat('party', undefined, 'normal')}>Spawn a party</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('party', undefined, 'royal')}>Spawn a royal</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('party', undefined, 'inspector')}>Spawn an inspector</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('applicant', 2)}>New applicant</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('legend')}>Summon Kevin</button>
          <button type="button" class="btn btn-plain" onClick={() => cheat('legend', 45)}>Summon Kevin at 45</button>
          <button type="button" class="btn btn-danger" onClick={() => cheat('evict')}>Kevin at the door</button>
        </div>
        <h3>Letters</h3>
        <div class="row-actions">
          <select value={letter} onChange={(e) => setLetter((e.target as HTMLSelectElement).value)} aria-label="Letter">
            <option value="">Any that suits</option>
            {EVENTS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
          <button type="button" class="btn btn-plain" onClick={() => cheat('letter', undefined, letter || undefined)}>
            Post it
          </button>
        </div>
      </div>
    </Modal>
  );
}
