import { game } from '../app/game';
import { setUi } from '../app/store';
import { PERKS } from '../data';
import { layerOpen, might, passiveRate } from '../sim/business';
import { canAbdicate, perkBlocked } from '../sim/prestige';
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
        Dungeon <span>Landlord</span>
      </div>
      <div class="purse" title={`${num(sim.s.run.earned)} gold earned in all`}>
        <Icon name="coin" size={26} />
        <span class="purse-gold" data-testid="gold">
          {num(Math.floor(sim.s.run.gold))}
        </span>
        <span class="purse-rate">{rate > 0 ? `+${num(rate)}/s` : ''}</span>
        {layerOpen(sim, 'guild') && (
          <span class="stat" title="Might: everyone in the guild, counted as soldiers">
            <Icon name="raid" size={14} /> {num(might(sim))}
            <span class="sr"> Might</span>
          </span>
        )}
        {layerOpen(sim, 'dungeon') && (
          <span class="stat" title="Renown: earned by public quests">
            <Icon name="fame" size={14} /> {num(Math.floor(sim.s.run.renown))}
            <span class="sr"> Renown</span>
          </span>
        )}
      </div>
      <div class="top-buttons">
        <button type="button" class="round throne-btn" onClick={() => setUi({ modal: 'throne' })} aria-label={`The throne: ${crowns} Crowns`} title="Abdication, perks and records">
          <Icon name="legend" size={18} />
          {calls && <i class="dot" />}
        </button>
        <button type="button" class="round" onClick={() => setUi({ modal: 'help' })} aria-label="Help">
          <Icon name="help" size={18} />
        </button>
        <button type="button" class="round" onClick={() => setUi({ modal: 'settings' })} aria-label="Settings">
          <Icon name="settings" size={18} />
        </button>
      </div>
    </header>
  );
}
