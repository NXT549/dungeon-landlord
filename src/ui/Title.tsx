import { useEffect, useState } from 'preact/hooks';
import { game } from '../app/game';
import { setUi, toast } from '../app/store';
import { unlockAudio } from '../audio/sfx';
import { Sprite } from './bits';

const CAST = ['hero.knight', 'tenant.goblin', 'hero.legend', 'tenant.slime', 'hero.wizard', 'tenant.skeleton', 'hero.bard'];

export function Title() {
  const [error, setError] = useState('');
  const saved = game.hasSave();
  const start = (fresh: boolean): void => {
    unlockAudio();
    try {
      if (fresh) game.newGame();
      else game.continueGame();
      setUi({ floor: 0, cell: -1, tool: null, tab: 'build', modal: null });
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
      <div class="title-card">
        <div class="title-cast" aria-hidden="true">
          {CAST.map((id, i) => (
            <Sprite key={id} id={id} size={i === 2 ? 76 : 60} class={`cast cast-${i}`} />
          ))}
        </div>
        <h1 class="title">
          Dungeon <span>Landlord</span>
        </h1>
        <p class="title-sub">Heroes are customers. Monsters are tenants. The house always wins.</p>
        <div class="title-buttons">
          {saved && (
            <button type="button" class="btn btn-primary big" onClick={() => start(false)}>
              Continue
            </button>
          )}
          <button
            type="button"
            class={`btn ${saved ? 'btn-plain' : 'btn-primary'} big`}
            onClick={() =>
              saved
                ? setUi({
                    confirm: {
                      title: 'Start a new game?',
                      text: 'Your saved dungeon, Deeds and collections will be replaced. Export a save code from Settings first if you might want them.',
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
        {error && (
          <p class="error">
            {error}{' '}
            <button type="button" class="link" onClick={() => toast('info', 'Try importing a save code', 'Settings → Save tools.')}>
              What now?
            </button>
          </p>
        )}
        <p class="title-foot muted small">Saves in this browser. No accounts, no internet needed.</p>
      </div>
    </div>
  );
}
