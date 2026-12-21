import { B, NEED_TEXT, fixtureDef, tenantDef, traitDef, zoneAt } from '../../data';
import { game } from '../../app/game';
import { setUi, ui } from '../../app/store';
import { entranceOf, exitOf } from '../../sim/grid';
import {
  baitCost,
  baitValue,
  digCost,
  hasPile,
  maxCharges,
  maxRoomLevel,
  moveCost,
  rearmCost,
  sellValue,
  trapDamage,
  upgradeCost,
  whyNotDig,
} from '../../sim/rooms';
import { evictionCost, levelCap, moodTarget, needMet, needsOf, recoverySeconds, rentShare, tenantAtk, tenantHp, xpNeeded } from '../../sim/tenants';
import { fixtureSprite } from '../../render/art';
import { Bar, Buy, Sprite, Stamp, moodWord } from '../bits';
import { act } from '../control';
import { clock, gold, num, pct } from '../hooks';
import { Icon } from '../Icon';
import { Tip, linesOf } from '../Tip';
import type { Tenant } from '../../sim/types';

export function TenantBlock({ t }: { t: Tenant }) {
  const sim = game.sim!;
  const def = tenantDef(t.species);
  const m = moodWord(t.mood);
  const share = rentShare(sim, t);
  const room = sim.s.run.floors[t.floor]!.rooms[t.cell]!;
  const cap = levelCap(sim, t.floor, room);
  const ko = t.ko > 0;
  const now = sim.s.tick;
  return (
    <div class="tenant-block">
      <div class="tenant-head">
        <Sprite id={`tenant.${t.species}`} size={56} />
        <div>
          <div class="card-title">{t.name}</div>
          <div class="card-text">
            Level {t.level} {def.name}
            {t.traits.length > 0 && ' · '}
            {t.traits.map((id) => (
              <Tip key={id} body={() => ({ title: traitDef(id).name, text: traitDef(id).blurb })}>
                <span class="trait">{traitDef(id).name}</span>
              </Tip>
            ))}
          </div>
          <div class="tenant-status">
            <Tip
              body={() => ({
                title: `Mood: ${m.word}`,
                text: `Heading towards ${Math.round(moodTarget(sim, t))}. Happy tenants fight harder and pay more.`,
                lines: linesOf((l) => moodTarget(sim, t, l)),
              })}
            >
              <span class={`mood mood-${m.kind}`}>
                <Sprite id={m.face} size={18} /> {m.word} ({Math.round(t.mood)})
              </span>
            </Tip>
            {ko && <Stamp kind="bad">Knocked out · back in {clock(Math.max(0, (t.ko - now) / B.TPS))}</Stamp>}
            {t.notice > 0 && <Stamp kind="bad">Moving out in {clock(Math.max(0, (t.notice - now) / B.TPS))}</Stamp>}
            {t.fight > 0 && <Stamp kind="warn">Fighting</Stamp>}
          </div>
        </div>
      </div>
      <dl class="stats">
        <Tip tag="div" body={() => ({ title: 'Health', lines: linesOf((l) => tenantHp(sim, t, l)) })}>
          <dt>Health</dt>
          <dd>
            {num(t.hp)} / {num(t.maxHp)}
          </dd>
        </Tip>
        <Tip tag="div" body={() => ({ title: 'Attack', lines: linesOf((l) => tenantAtk(sim, t, l)) })}>
          <dt>Attack</dt>
          <dd>{num(t.atk)}</dd>
        </Tip>
        <Tip tag="div" body={() => ({ title: 'Rent', text: 'Your share of every purse they take.', lines: linesOf((l) => rentShare(sim, t, l)) })}>
          <dt>Rent</dt>
          <dd>{pct(share)} of loot</dd>
        </Tip>
        <Tip tag="div" body={() => ({ title: 'Experience', text: `Kills make them stronger, up to level ${cap} in a room this good. Upgrade the lair to raise the cap.` })}>
          <dt>Level</dt>
          <dd>
            {t.level}/{cap} <span class="muted">({num(t.xp)}/{num(xpNeeded(sim, t))} xp)</span>
          </dd>
        </Tip>
        <div>
          <dt>Kills</dt>
          <dd>{num(t.kills)}</dd>
        </div>
        <div>
          <dt>Paid you</dt>
          <dd>{gold(t.paid)}</dd>
        </div>
      </dl>
      <div class="needs">
        {needsOf(t).map((n) => {
          const met = needMet(sim, t.floor, t.cell, n.id);
          const text = NEED_TEXT[n.id]!;
          return (
            <span key={n.id} class={`need ${met ? 'met' : 'unmet'}`}>
              <Icon name={met ? 'check' : 'close'} size={12} /> {met ? text.met : text.unmet}
            </span>
          );
        })}
      </div>
      <div class="rent-row">
        <span class="muted small">Rent share</span>
        <button type="button" class="chip" onClick={() => act({ do: 'rent', tenant: t.id, rent: t.rent - 0.05 }, true)} aria-label="Lower rent">
          −
        </button>
        <span class="rent-val">{pct(t.rent)}</span>
        <button type="button" class="chip" onClick={() => act({ do: 'rent', tenant: t.id, rent: t.rent + 0.05 }, true)} aria-label="Raise rent">
          +
        </button>
        <span class="muted small">They offered {pct(t.offered)}. More than that sours the mood.</span>
      </div>
      <div class="row-actions">
        <Buy
          kind="danger"
          small
          cost={evictionCost(t)}
          why={t.fight > 0 ? `${t.name} is busy with a customer.` : ''}
          onClick={() =>
            setUi({
              confirm: {
                title: `Evict ${t.name}?`,
                text: `You’ll pay ${gold(evictionCost(t))} in compensation and the lair will stand empty until someone else moves in.`,
                yes: 'Evict',
                danger: true,
                run: () => act({ do: 'evict', tenant: t.id }),
              },
            })
          }
        >
          Evict
        </Buy>
        <span class="muted small">Recovers from a beating in {clock(recoverySeconds(sim, t))}.</span>
      </div>
    </div>
  );
}

export function RoomCard() {
  const sim = game.sim!;
  const run = sim.s.run;
  const floorIndex = Math.min(ui.floor, run.floors.length - 1);
  const f = run.floors[floorIndex]!;
  const cell = ui.cell;
  const room = f.rooms[cell];
  if (!room) return null;
  const z = zoneAt(f.zone);
  const close = (): void => setUi({ cell: -1 });
  const header = (title: string, sprite?: string) => (
    <div class="room-head">
      {sprite && <Sprite id={sprite} size={64} />}
      <div class="room-title">
        <div class="muted small">
          {z.code} · room {cell + 1}
        </div>
        <h2>{title}</h2>
      </div>
      <button type="button" class="chip close" onClick={close} aria-label="Close">
        <Icon name="close" size={13} />
      </button>
    </div>
  );

  if (!room.dug) {
    const why = whyNotDig(sim, floorIndex, cell);
    return (
      <div class="panel room-card">
        {header('Solid rock')}
        <p>Nothing in here but more of the same. Dig it out to make a room.</p>
        <Buy cost={digCost(sim, floorIndex)} why={why} onClick={() => act({ do: 'dig', floor: floorIndex, cell })}>
          <Icon name="build" size={15} /> Dig it out
        </Buy>
      </div>
    );
  }
  if (cell === entranceOf(f.zone) || cell === exitOf(f.zone)) {
    const lift = cell === entranceOf(f.zone);
    return (
      <div class="panel room-card">
        {header(lift ? 'The lift' : 'The stairs', lift ? `lift.${f.zone}` : `stairs.${f.zone}`)}
        <p>
          {lift
            ? 'Heroes arrive here, fresh and hopeful. Nothing can be built in the lift.'
            : 'Heroes who make it this far leave by the stairs and tell everyone about it. Keep them clear.'}
        </p>
      </div>
    );
  }
  if (!room.fix) {
    return (
      <div class="panel room-card">
        {header('An empty room')}
        <p>Four walls and a draught. Pick something from the Build list, then tap this room.</p>
        <button type="button" class="btn btn-plain" onClick={() => setUi({ tab: 'build', cell: -1 })}>
          Open the Build list
        </button>
        {hasPile(room) && (
          <Buy onClick={() => act({ do: 'collect', floor: floorIndex, cell })} costLabel={gold(room.pile + room.pileRent)}>
            Collect
          </Buy>
        )}
      </div>
    );
  }

  const def = fixtureDef(room.fix);
  const spent = (def.kind === 'trap' && room.charges <= 0) || (def.kind === 'bait' && !room.full);
  const maxLevel = def.kind === 'shop' ? 3 : maxRoomLevel(sim);
  const upCost = upgradeCost(sim, floorIndex, cell);
  const tenant = room.tenant > 0 ? sim.tenants.get(room.tenant) : undefined;
  return (
    <div class="panel room-card">
      {header(def.name, fixtureSprite(room.fix, spent, room.lvl))}
      <div class="room-tags">
        <Stamp kind="info">Level {room.lvl}</Stamp>
        {!room.on && <Stamp kind="dim">Switched off</Stamp>}
        {spent && <Stamp kind="bad">{def.kind === 'trap' ? 'Needs re-arming' : 'Empty'}</Stamp>}
        {room.flood > 0 && <Stamp kind="warn">Flooded</Stamp>}
      </div>
      <p class="card-text">{def.desc}</p>

      {def.trap && (
        <dl class="stats">
          <Tip tag="div" body={() => ({ title: 'Damage per hit', lines: linesOf((l) => trapDamage(sim, floorIndex, cell, l)) })}>
            <dt>Damage</dt>
            <dd>{num(trapDamage(sim, floorIndex, cell))}</dd>
          </Tip>
          <div>
            <dt>Charges</dt>
            <dd>
              <Bar value={room.charges} max={maxCharges(sim, room)} kind={room.charges > 0 ? 'good' : 'bad'} label={`${room.charges}/${maxCharges(sim, room)}`} />
            </dd>
          </div>
          <div>
            <dt>Kills</dt>
            <dd>{num(room.kills)}</dd>
          </div>
          <div>
            <dt>Fired</dt>
            <dd>{num(room.fired)}</dd>
          </div>
        </dl>
      )}
      {def.bait !== undefined && (
        <dl class="stats">
          <div>
            <dt>Treasure</dt>
            <dd>{room.full ? `${gold(baitValue(f, room))} inside` : 'Taken'}</dd>
          </div>
          <div>
            <dt>Refill</dt>
            <dd>{gold(baitCost(sim, floorIndex, cell))}</dd>
          </div>
        </dl>
      )}

      <div class="row-actions">
        {def.trap && (
          <Buy cost={rearmCost(sim, floorIndex, cell)} why={rearmCost(sim, floorIndex, cell) <= 0 ? 'It’s already set.' : ''} onClick={() => act({ do: 'rearm', floor: floorIndex, cell })}>
            Re-arm
          </Buy>
        )}
        {def.bait !== undefined && (
          <Buy cost={baitCost(sim, floorIndex, cell)} why={room.full ? 'It’s still full.' : ''} onClick={() => act({ do: 'refill', floor: floorIndex, cell })}>
            Refill
          </Buy>
        )}
        <Buy
          kind="plain"
          cost={upCost}
          why={room.lvl >= maxLevel ? (def.kind === 'shop' ? 'It’s as nice as a counter gets.' : 'Planning permission says no. See Upgrades.') : ''}
          onClick={() => act({ do: 'upgrade', floor: floorIndex, cell })}
        >
          Upgrade to level {room.lvl + 1}
        </Buy>
        {hasPile(room) && (
          <Buy onClick={() => act({ do: 'collect', floor: floorIndex, cell })} costLabel={`${gold(room.pile + room.pileRent)}${room.drops.length ? ` + ${room.drops.length} gear` : ''}`}>
            Collect
          </Buy>
        )}
      </div>
      <div class="row-actions">
        <button type="button" class="btn btn-plain btn-small" onClick={() => act({ do: 'toggle', floor: floorIndex, cell }, true)}>
          {room.on ? 'Switch off' : 'Switch on'}
        </button>
        <Buy kind="plain" small cost={moveCost(sim, floorIndex, cell)} onClick={() => setUi({ tool: { kind: 'move', from: cell } })}>
          Move
        </Buy>
        <Buy
          kind="danger"
          small
          costLabel={`+${gold(sellValue(room))}`}
          onClick={() =>
            setUi({
              confirm: {
                title: `Sell the ${def.name}?`,
                text: `You get ${gold(sellValue(room))} back${tenant ? `, and ${tenant.name} will have to move out` : ''}.`,
                yes: 'Sell',
                danger: true,
                run: () => {
                  if (act({ do: 'sell', floor: floorIndex, cell }).ok) setUi({ cell: -1 });
                },
              },
            })
          }
        >
          Sell
        </Buy>
      </div>
      {ui.tool?.kind === 'move' && <p class="hint">Tap an empty room on this floor to move it there.</p>}

      {def.kind === 'lair' &&
        (tenant ? (
          <TenantBlock t={tenant} />
        ) : (
          <div class="empty-lair">
            <p>Nobody lives here yet.</p>
            {run.unlocked['tab.tenants'] !== undefined ? (
              <button type="button" class="btn btn-primary" onClick={() => setUi({ tab: 'tenants', cell: -1 })}>
                See who’s applied
              </button>
            ) : (
              <p class="muted small">Monsters will start asking about rooms once word gets around.</p>
            )}
          </div>
        ))}
      {def.kind === 'shop' && (
        <button type="button" class="btn btn-plain" onClick={() => setUi({ tab: 'shop', cell: -1 })} disabled={run.unlocked['tab.shop'] === undefined}>
          Manage the stock
        </button>
      )}
      <p class="muted small">Total spent on this room: {gold(room.spent)}.</p>
    </div>
  );
}
