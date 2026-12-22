import { useEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { setUi } from '../app/store';
import { unlockAudio } from '../audio/context';
import { BUSINESSES, MORT } from '../data';
import { useSoon } from './hooks';
import { Icon, type IconName } from './Icon';
import { Backdrop } from './map/KingdomMap';
import { Cast, Lid } from './map/Lid';

const CAST = [BUSINESSES[0]!.manager!.art, BUSINESSES[1]!.manager!.art, MORT, BUSINESSES[2]!.manager!.art, BUSINESSES[3]!.manager!.art];

/** The name, spelled out in spaces off the board. */
const TILES = [...'Dungeon'].map((letter, i) => ({
  letter,
  color: ['#f2b632', '#5bbdb0', '#ee8aa0', '#8cc474', '#b9a2e6', '#ee9a5a', '#7cc0e4'][i]!,
}));

const FACTS: [IconName, string][] = [
  ['pawn', 'One player'],
  ['cake', 'Ages 8 to 800'],
  ['clock', 'Plays itself'],
];

export function Title() {
  const [error, setError] = useState('');
  const soon = useSoon(true);
  const saved = game.hasSave();
  const start = (fresh: boolean): void => {
    unlockAudio();
    try {
      if (fresh) game.newGame();
      else game.continueGame();
      setUi({ tab: 'panel', view: 'home', modal: null });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That save wouldn’t open.');
    }
  };
  // Debug only: ?debug=1&play=1 skips the title screen, so a reload lands straight back in the game.
  useEffect(() => {
    if (game.debug && saved && new URLSearchParams(location.search).has('play')) start(false);
  }, []);
  return (
    <div class="title-screen">
      {soon ? <Backdrop /> : <div class="map" />}
      <div class="title-card">
        <div class="lid">
          <Lid />
          <Cast cast={CAST} />
          <div class="lid-copy">
            <h1 aria-label="Dungeon Landlord">
              <span class="lid-tiles" aria-hidden="true">
                {TILES.map((t, i) => (
                  <i key={i} style={{ '--c': t.color }}>
                    {t.letter}
                  </i>
                ))}
              </span>
              <span class="lid-word" data-word="Landlord" aria-hidden="true">
                Landlord
              </span>
            </h1>
            <p class="lid-ribbon">Start with one ale tap. End up owning the map.</p>
            <div class="title-buttons">
              {saved && (
                <button type="button" class="btn btn-gold big" onClick={() => start(false)}>
                  Continue
                </button>
              )}
              <button
                type="button"
                class={`btn ${saved ? 'btn-plain' : 'btn-gold big'}`}
                onClick={() =>
                  saved
                    ? setUi({
                        confirm: {
                          title: 'Start a new game?',
                          text: 'Your saved game will be replaced.',
                          yes: 'Start again',
                          danger: true,
                          run: () => start(true),
                        },
                      })
                    : start(true)
                }
              >
                New game
              </button>
              <button type="button" class="btn btn-plain" onClick={() => setUi({ modal: 'settings' })}>
                Settings
              </button>
            </div>
            {error && <p class="error">{error}</p>}
          </div>
          <ul class="lid-facts">
            {FACTS.map(([icon, text]) => (
              <li key={icon}>
                <Icon name={icon} size={18} /> {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
