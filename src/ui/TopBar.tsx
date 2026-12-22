import { game } from '../app/game';
import { setUi } from '../app/store';
import { PERKS } from '../data';
import { layerOpen, might, passiveRate } from '../sim/business';
import { canAbdicate, perkBlocked } from '../sim/prestige';
import { Badge } from './art/Badge';
import { num } from './hooks';
import { Icon } from './Icon';

export function TopBar() {
  const sim = game.sim!;
  const rate = passiveRate(sim);
  const crowns = sim.s.meta.crowns;
  // A dot when there's something to do up there.
  const calls = (canAbdicate(sim) && sim.s.run.n === 1) || PERKS.some((p) => perkBlocked(sim, p.id) === null);
  return (
    <header class="topbar">
      <div class="brand">
        <Badge name="inn" size={40} />
        <span>
          Dungeon <b>Landlord</b>
        </span>
      </div>
      <div class="purse" title={`${num(sim.s.run.earned)} gold earned in all`}>
        <i class="coin" aria-hidden="true" />
        <span class="purse-gold" data-testid="gold">
          {num(Math.floor(sim.s.run.gold))}
        </span>
        <span class="purse-rate">{rate > 0 ? `+${num(rate)}/s` : ''}</span>
        {layerOpen(sim, 'guild') && (
          <span class="purse-more">
            <span class="stat" title="Might: everyone in the guild, counted as soldiers">
              <Icon name="swords" size={14} /> {num(might(sim))}
              <span class="sr"> Might</span>
            </span>
            {layerOpen(sim, 'dungeon') && (
              <span class="stat" title="Renown: earned by public quests">
                <Icon name="star" size={14} /> {num(Math.floor(sim.s.run.renown))}
                <span class="sr"> Renown</span>
              </span>
            )}
          </span>
        )}
      </div>
      <div class="top-buttons">
        <button type="button" class="round throne-btn" onClick={() => setUi({ modal: 'throne' })} aria-label={`The throne: ${crowns} Crowns`} title="Abdication, perks and records">
          <Badge name="crown" size={22} />
          {calls && <i class="dot" />}
        </button>
        <button type="button" class="round" onClick={() => setUi({ modal: 'help' })} aria-label="Help">
          <Icon name="help" size={20} />
        </button>
        <button type="button" class="round" onClick={() => setUi({ modal: 'settings' })} aria-label="Settings">
          <Icon name="settings" size={20} />
        </button>
      </div>
    </header>
  );
}
