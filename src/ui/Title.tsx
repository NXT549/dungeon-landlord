import { useEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { setUi } from '../app/store';
import { unlockAudio } from '../audio/sfx';
import { BUSINESSES, MORT } from '../data';
import { Portrait } from './bits';
import { KingdomMap } from './map/KingdomMap';

const CAST = [BUSINESSES[0]!.manager!.art, BUSINESSES[1]!.manager!.art, MORT, BUSINESSES[2]!.manager!.art, BUSINESSES[3]!.manager!.art];

export function Title() {
  const [error, setError] = useState('');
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
      <KingdomMap backdrop />
      <div class="title-card">
        <div class="title-cast" aria-hidden="true">
          {CAST.map((art, i) => (
            <Portrait key={i} art={art} size={i === 2 ? 72 : 56} />
          ))}
        </div>
        <h1>
          Dungeon <span>Landlord</span>
        </h1>
        <p>Start with one ale tap. End up owning the map.</p>
        <div class="title-buttons">
          {saved && (
            <button type="button" class="btn btn-gold big" onClick={() => start(false)}>
              Continue
            </button>
          )}
          <button
            type="button"
            class={`btn ${saved ? 'btn-plain' : 'btn-gold'} big`}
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
          <button type="button" class="btn btn-plain big" onClick={() => setUi({ modal: 'settings' })}>
            Settings
          </button>
        </div>
        {error && <p class="error">{error}</p>}
      </div>
    </div>
  );
}
