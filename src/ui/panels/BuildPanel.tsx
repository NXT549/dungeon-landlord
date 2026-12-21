import { FIXTURES, ZONES, zoneAt } from '../../data';
import type { FixtureDef, FixtureKind } from '../../data/types';
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { nextFloor } from '../../sim/actions';
import { upkeep } from '../../sim/economy';
import { buildCost, buildableOn, digCost, hasPile, rearmCost, baitCost } from '../../sim/rooms';
import { fixtureSprite } from '../../render/art';
import { Buy, Section, Sprite } from '../bits';
import { act } from '../control';
import { gold } from '../hooks';
import { Icon } from '../Icon';
import { Tip, linesOf } from '../Tip';

const KIND_NAME: Record<FixtureKind, string> = {
  trap: 'Traps',
  bait: 'Treasure bait',
  lair: 'Lairs',
  shop: 'Shop',
  amenity: 'Amenities',
};

const KIND_HELP: Record<FixtureKind, string> = {
  trap: 'Hurt heroes. Every gold coin a trap kills for is yours, but they need re-arming.',
  bait: 'Treasure lures heroes into rooms. Refill it after they take it.',
  lair: 'Somewhere for a tenant to live. Tenants fight for free and pay rent out of their kills.',
  shop: 'Heroes buy gear here on the way in. Better gear keeps them alive.',
  amenity: 'Make the place nicer. Nicer places get better reviews.',
};

function FixtureCard({ def, floor }: { def: FixtureDef; floor: number }) {
  const sim = game.sim!;
  const cost = buildCost(sim, floor, def.id);
  const active = ui.tool?.kind === 'build' && ui.tool.fix === def.id;
  const used = sim.s.run.floors[floor]!.rooms.filter((r) => r.fix === def.id).length;
  const full = def.perFloor !== undefined && used >= def.perFloor;
  const broke = sim.s.run.gold < cost;
  const note = full ? (def.perFloor === 1 ? 'One per floor.' : `No more than ${def.perFloor} per floor.`) : broke ? 'You can’t afford it yet.' : 'Then tap an empty room.';
  return (
    <button
      type="button"
      class={`card fixture-card ${active ? 'active' : ''} ${broke || full ? 'dim' : ''}`}
      aria-pressed={active}
      onClick={() => setUi({ tool: active ? null : { kind: 'build', fix: def.id }, cell: -1 })}
      title={`${def.blurb} ${note}`}
    >
      <Sprite id={fixtureSprite(def.id, false, 1)} size={72} />
      <span class="card-title">{def.name}</span>
      <span class="card-meta">
        {(broke || full) && <Icon name="lock" size={11} />}
        <span class={broke ? 'cost-bad' : 'cost'}>{gold(cost)}</span>
        {def.perFloor !== undefined && (
          <span class="muted">
            {' '}
            · {used}/{def.perFloor}
          </span>
        )}
      </span>
      {(broke || full) && <span class="sr-only">{note}</span>}
    </button>
  );
}

export function BuildPanel() {
  const sim = game.sim!;
  const run = sim.s.run;
  const floorIndex = Math.min(ui.floor, run.floors.length - 1);
  const floor = run.floors[floorIndex]!;
  const z = zoneAt(floor.zone);
  const list = buildableOn(sim, floorIndex);
  const kinds: FixtureKind[] = ['trap', 'bait', 'lair', 'shop', 'amenity'];
  const digging = ui.tool?.kind === 'dig';
  const next = nextFloor(sim);
  let rearmTotal = 0;
  let refillTotal = 0;
  let piles = 0;
  run.floors.forEach((f, fi) =>
    f.rooms.forEach((r, c) => {
      if (!r.fix) return;
      rearmTotal += rearmCost(sim, fi, c);
      if (r.fix && !r.full && FIXTURES.find((d) => d.id === r.fix)?.kind === 'bait') refillTotal += baitCost(sim, fi, c);
      if (hasPile(r)) piles++;
    }),
  );
  const upcoming = FIXTURES.filter((d) => run.unlocked[`fixture.${d.id}`] === undefined && d.zone <= floor.zone && !d.perk).length;
  const tool = ui.tool;
  const picked = tool?.kind === 'build' ? list.find((d) => d.id === tool.fix) : undefined;

  return (
    <div class="panel build-panel">
      <div class="zone-head" style={{ '--zone': z.palette.accent } as never}>
        <div title={z.tagline}>
          <span class="zone-code">{z.code}</span> <span class="zone-name">{z.name}</span>
        </div>
        <Tip body={() => ({ title: 'Upkeep', text: 'Charged every minute for rooms with something in them.', lines: linesOf((l) => upkeep(sim, l)) })}>
          <span class="muted small">Upkeep {gold(upkeep(sim))}/min</span>
        </Tip>
      </div>

      <div class="tool-row">
        <Buy
          kind={digging ? 'primary' : 'plain'}
          cost={digCost(sim, floorIndex)}
          onClick={() => setUi({ tool: digging ? null : { kind: 'dig' }, cell: -1 })}
        >
          <Icon name="build" size={15} />
          {digging ? ' Digging… (tap rock)' : ' Dig a room'}
        </Buy>
      </div>

      {kinds.map((k) => {
        const defs = list.filter((d) => d.kind === k);
        if (defs.length === 0) return null;
        return (
          <Section key={k} title={KIND_NAME[k]} aside={<Tip body={() => ({ title: KIND_NAME[k], text: KIND_HELP[k] })}><span class="info">i</span></Tip>}>
            <div class="card-list tiles">
              {defs.map((d) => (
                <FixtureCard key={d.id} def={d} floor={floorIndex} />
              ))}
            </div>
          </Section>
        );
      })}
      {upcoming > 0 && <p class="muted small">{upcoming} more fixtures will turn up as the dungeon gets busier.</p>}

      {/* Only the chores that need doing are listed. */}
      {(rearmTotal > 0 || refillTotal > 0 || piles > 0) && (
        <Section title="Chores">
          <div class="chores">
            {rearmTotal > 0 && (
              <Buy small kind="plain" cost={rearmTotal} onClick={() => act({ do: 'rearmAll' })}>
                Re-arm all traps
              </Buy>
            )}
            {refillTotal > 0 && (
              <Buy small kind="plain" cost={refillTotal} onClick={() => act({ do: 'refillAll' })}>
                Refill all treasure
              </Buy>
            )}
            {piles > 0 && (
              <Buy small kind="plain" costLabel={`${piles} ${piles === 1 ? 'room' : 'rooms'}`} onClick={() => act({ do: 'collectAll' })}>
                Collect everything
              </Buy>
            )}
          </div>
        </Section>
      )}

      {next && (
        <Section title="Dig deeper">
          <div class="next-floor">
            <Sprite id={`lift.${ZONES[next.index]!.id === undefined ? 0 : next.index}`} size={44} />
            <div title={zoneAt(next.index).tagline}>
              <div class="card-title">
                {zoneAt(next.index).code}: {zoneAt(next.index).name}
              </div>
              <div class="card-meta">
                Needs {next.fame} fame and {gold(next.cost)}
              </div>
            </div>
            <Buy cost={next.cost} why={next.why} onClick={() => act({ do: 'openFloor' })}>
              Open {zoneAt(next.index).code}
            </Buy>
          </div>
        </Section>
      )}

      {/* What the picked fixture does, pinned to the bottom of the panel so it can't scroll away. */}
      {picked && (
        <p class="picked" role="status">
          <b>{picked.name}.</b> {picked.blurb}
        </p>
      )}
    </div>
  );
}
