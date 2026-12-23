/** The lid of the box, propped up beside an island. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { showpiece } from '../app/showpiece';
import { notice, setUi, tidyUi } from '../app/store';
import { unlockAudio } from '../audio/context';
import { COLONY_NAMES, LEASE_LIST, LEASES, type LeaseId } from '../data';
import { PATRON_ART, STEWARD } from '../render/art/cast';
import { Land, viewOf } from '../render/board/Land';
import { Movers } from '../render/board/Movers';
import { BOARD } from '../render/board/geometry';
import { Cast, Lid } from '../render/scenes';
import { still } from '../render/still';
import { lower, plural } from '../sim';
import { useSize, useSoon } from './hooks';
import { Icon, type IconName } from './Icon';
import { dateText } from './say';

/** The biggest number an island can have, for the sake of the box it's typed in. */
const ISLANDS = 999_999;
const anyIsland = (): number => 1 + Math.floor(Math.random() * ISLANDS);
const anyName = (but = ''): string => {
  const list = COLONY_NAMES.filter((n) => n !== but);
  return list[Math.floor(Math.random() * list.length)]!;
};

/** The island behind the lid. Changing its number changes the island, and that's the one you'd get. */
const Backdrop = still<{ seed: number; moving: boolean }>(({ seed, moving }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [w, h] = useSize(ref);
  const made = useRef<{ seed: number; sim: ReturnType<typeof showpiece> } | null>(null);
  if (made.current?.seed !== seed) made.current = { seed, sim: showpiece(seed) };
  const { sim } = made.current!;
  const view = viewOf(sim);
  // All of it if there's room, and otherwise the middle.
  const scale = Math.max(Math.min(w / BOARD.w, h / BOARD.h), Math.max(w / BOARD.w, h / BOARD.h) * 0.8);
  const [ox, oy] = [(w - BOARD.w * scale) / 2, (h - BOARD.h * scale) / 2];
  return (
    <div ref={ref} class="map backdrop" aria-hidden="true">
      {w > 0 && (
        <>
          <svg viewBox={`${-ox / scale} ${-oy / scale} ${w / scale} ${h / scale}`}>
            <Land {...view} />
          </svg>
          <div class="movers" style={{ transform: `translate(${ox}px,${oy}px) scale(${scale})` }}>
            <Movers sim={sim} frac={0} road={view.road} moving={moving} tracks={view.tracks} quiet />
          </div>
        </>
      )}
    </div>
  );
});

/** The name, spelled out in spaces off the board. */
const TILES = [...'Freehold'].map((letter, i) => ({
  letter,
  color: ['#f2b632', '#5bbdb0', '#ee8aa0', '#8cc474', '#b9a2e6', '#ee9a5a', '#7cc0e4', '#e35b43'][i]!,
}));

const FACTS: [IconName, string][] = [
  ['pawn', 'One player'],
  ['clock', 'Ages 8 to 800'],
  ['flag', 'No dice'],
];

const CAST = [PATRON_ART.exchequer, PATRON_ART.abbess, STEWARD, PATRON_ART.baron, PATRON_ART.harbour];

export function Title() {
  const [{ loaded, from, faults }] = useState(() => game.saved());
  const [seed, setSeed] = useState(anyIsland);
  const [name, setName] = useState(() => anyName());
  const [lease, setLease] = useState<LeaseId>('fair');
  const [error, setError] = useState('');
  /** One that's been lost can be looked back at, but nobody minds if it's cleared away. */
  const over = loaded?.state.over ?? null;
  const soon = useSoon(true);

  const go = (run: () => string | null | void): void => {
    unlockAudio();
    try {
      const said = run();
      tidyUi();
      if (said) notice('bad', 'letter', 'An older save', said, 12);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That save wouldn’t open.');
    }
  };
  const fresh = (): void => go(() => game.newGame({ seed, lease, name: name.trim() || anyName() }));
  // Debug only: ?debug=1&play=1 skips the title, so a reload lands straight back in the game.
  useEffect(() => {
    if (game.debug && loaded && new URLSearchParams(location.search).has('play')) go(() => game.continueGame());
  }, []);

  return (
    <div class="title-screen">
      {soon ? <Backdrop seed={seed} moving={!reducedMotion(game.settings)} /> : <div class="map backdrop" />}
      <div class="title-card">
        <div class="lid">
          <Lid />
          {soon && <Cast cast={CAST} />}
          <h1 aria-label="Freehold">
            <span class="lid-tiles" aria-hidden="true">
              {TILES.map((t, i) => (
                <i key={i} style={{ '--c': t.color }}>
                  {t.letter}
                </i>
              ))}
            </span>
          </h1>
          <p class="lid-ribbon">Lease an island. Buy it off the King.</p>
          {loaded && (
            <button type="button" class="btn btn-lid big" onClick={() => go(() => game.continueGame())}>
              {over ? 'Look back' : 'Continue'}
              <small>
                {loaded.state.name}, {lower(dateText(loaded.state.tick))}, {over === 'broke' ? 'taken back by the Crown' : over ? 'deserted' : plural(loaded.state.settlers.length, 'settler')}
              </small>
            </button>
          )}
          {faults.length > 0 && (
            <p class="error">
              {faults[0]} {loaded && from > 0 && 'There’s an older copy, and that one opens.'}
            </p>
          )}
          {error && <p class="error">{error}</p>}
          <div class="terms-card">
            <label class="lid-field">
              <span>Colony</span>
              <input type="text" class="text" maxLength={24} value={name} onInput={(e) => setName(e.currentTarget.value)} />
              <button type="button" class="btn btn-plain" onClick={() => setName(anyName(name))}>
                Another
              </button>
            </label>
            <label class="lid-field">
              <span>Island</span>
              <input
                type="number"
                class="text"
                min={1}
                max={ISLANDS}
                value={seed}
                onChange={(e) => setSeed(Math.min(ISLANDS, Math.max(1, Math.floor(Number(e.currentTarget.value)) || 1)))}
              />
              <button type="button" class="btn btn-plain" onClick={() => setSeed(anyIsland())}>
                Another
              </button>
            </label>
            <fieldset class="lid-leases">
              <legend>Lease</legend>
              {LEASE_LIST.map((l) => (
                <label key={l.id} class={lease === l.id ? 'on' : ''}>
                  <input type="radio" name="lease" value={l.id} checked={lease === l.id} onChange={() => setLease(l.id)} />
                  {l.name.replace(' lease', '')}
                </label>
              ))}
              <p>
                {LEASES[lease].text} You start with {LEASES[lease].marks} marks.
              </p>
            </fieldset>
            <button
              type="button"
              class={`btn ${loaded && !over ? 'btn-plain' : 'btn-gold'} big`}
              onClick={() =>
                loaded && !over
                  ? setUi({
                      confirm: {
                        title: 'Start a new colony?',
                        text: `It takes the place of ${loaded.state.name}, which becomes the backup.`,
                        yes: 'Start again',
                        danger: true,
                        run: fresh,
                      },
                    })
                  : fresh()
              }
            >
              New game
            </button>
            <button type="button" class="lid-link" onClick={() => setUi({ modal: 'settings' })}>
              <Icon name="settings" size={15} /> Settings and save codes
            </button>
          </div>
          <ul class="lid-facts">
            {FACTS.map(([icon, text]) => (
              <li key={icon}>
                <Icon name={icon} size={17} /> {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
