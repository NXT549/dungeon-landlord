import { B, FIXTURES, ITEMS } from '../../data';
import type { ItemKind } from '../../data/types';
import { game } from '../../app/game';
import { setUi } from '../../app/store';
import { gearName, gearValue, restoreCost, scrapValue } from '../../sim/gear';
import { isPaper, itemAvailable, newPrice, stockCap, usedPrice, wholesale } from '../../sim/shop';
import { Buy, Section, Sprite, Stamp } from '../bits';
import { act } from '../control';
import { gold, num, pct } from '../hooks';
import { Tip, linesOf } from '../Tip';

const KINDS: { id: ItemKind | 'used'; name: string }[] = [
  { id: 'weapon', name: 'Weapons' },
  { id: 'armor', name: 'Armour' },
  { id: 'trinket', name: 'Trinkets' },
  { id: 'consumable', name: 'Potions and sundries' },
  { id: 'used', name: 'Second-hand' },
];

const SHOPS = new Set(FIXTURES.filter((f) => f.kind === 'shop').map((f) => f.id));

function Markup({ kind }: { kind: ItemKind | 'used' }) {
  const sim = game.sim!;
  const value = sim.s.run.shop.markup[kind];
  const i = B.markupSteps.indexOf(value);
  const set = (step: number): void => {
    const j = Math.max(0, Math.min(B.markupSteps.length - 1, (i < 0 ? 2 : i) + step));
    act({ do: 'markup', kind, value: B.markupSteps[j]! }, true);
  };
  return (
    <Tip body={() => ({ title: 'Markup', text: 'Higher prices mean more gold per sale, but fewer heroes can afford it. Fewer heroes with good gear means more deaths.' })}>
      <span class="markup">
        <button type="button" class="chip" onClick={() => set(-1)} aria-label="Cheaper" disabled={i === 0}>
          −
        </button>
        <span>×{value}</span>
        <button type="button" class="chip" onClick={() => set(1)} aria-label="Dearer" disabled={i === B.markupSteps.length - 1}>
          +
        </button>
      </span>
    </Tip>
  );
}

export function ShopPanel() {
  const sim = game.sim!;
  const run = sim.s.run;
  const shop = run.shop;
  const cap = stockCap(sim);
  const clerk = (sim.mods.auto.restock ?? 0) > 0;
  const counters = run.floors.reduce((n, f) => n + f.rooms.filter((r) => SHOPS.has(r.fix)).length, 0);
  const items = ITEMS.filter((i) => itemAvailable(sim, i));
  const locked = ITEMS.length - items.length;
  return (
    <div class="panel shop-panel">
      {counters === 0 && (
        <div class="notice">
          <b>No counter yet.</b> Heroes can only shop if a floor has a Shop Counter. Build one from the Build list.
          <button type="button" class="btn btn-plain btn-small" onClick={() => setUi({ tab: 'build' })}>
            Build list
          </button>
        </div>
      )}
      <p class="muted small">
        Heroes buy on the way in. Good gear keeps them alive, which means fame, not gold. When they die anyway, the gear comes back to the second-hand rack.
      </p>
      {KINDS.filter((k) => k.id !== 'used').map((k) => {
        const list = items.filter((i) => i.kind === k.id);
        if (list.length === 0) return null;
        return (
          <Section key={k.id} title={k.name} aside={<Markup kind={k.id} />}>
            <ul class="stock-list">
              {list.map((item) => {
                const have = shop.stock[item.id] ?? 0;
                const paper = isPaper(item);
                const target = shop.target[item.id] ?? 0;
                return (
                  <li key={item.id} class="stock-row">
                    <Sprite id={`item.${item.id}`} size={36} />
                    <div class="stock-info">
                      <div class="card-title">
                        {item.name} <span class="muted small">tier {item.tier}</span>
                      </div>
                      <div class="card-text small">{item.blurb}</div>
                      <div class="card-meta">
                        <Tip body={() => ({ title: 'Shelf price', lines: linesOf((l) => newPrice(sim, item, l)) })}>
                          <span>Sells for {gold(newPrice(sim, item))}</span>
                        </Tip>
                        {!paper && <span class="muted"> · costs you {gold(wholesale(sim, item))}</span>}
                        {paper && <span class="muted"> · priced to the customer, no stock needed</span>}
                      </div>
                    </div>
                    {!paper && (
                      <div class="stock-ctrl">
                        <span class={`stock-count ${have === 0 ? 'empty' : ''}`}>
                          {have === 0 ? 'Sold out' : `${have}/${cap}`}
                        </span>
                        <div class="row-actions">
                          <Buy small kind="plain" cost={wholesale(sim, item)} why={have >= cap ? 'The shelf is full.' : ''} onClick={() => act({ do: 'restock', item: item.id, n: 1 }, true)}>
                            +1
                          </Buy>
                          <Buy small kind="plain" cost={wholesale(sim, item) * Math.max(1, cap - have)} why={have >= cap ? 'The shelf is full.' : ''} onClick={() => act({ do: 'restock', item: item.id, n: cap - have }, true)}>
                            Fill
                          </Buy>
                        </div>
                        {clerk && (
                          <label class="target">
                            <span class="small muted">Clerk keeps</span>
                            <button type="button" class="chip" onClick={() => act({ do: 'target', item: item.id, n: target - 1 }, true)} aria-label="Fewer">
                              −
                            </button>
                            <span>{target}</span>
                            <button type="button" class="chip" onClick={() => act({ do: 'target', item: item.id, n: target + 1 }, true)} aria-label="More">
                              +
                            </button>
                          </label>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Section>
        );
      })}
      {locked > 0 && <p class="muted small">{locked} more items in the catalogue, for richer customers.</p>}

      <Section title={`Second-hand rack (${shop.rack.length})`} aside={<Markup kind="used" />}>
        {shop.rack.length === 0 && <p class="muted">Empty. Gear lands here when its owner doesn’t need it any more.</p>}
        <ul class="rack">
          {[...shop.rack]
            .sort((a, b) => b.owners - a.owners || gearValue(sim, b) - gearValue(sim, a))
            .slice(0, 40)
            .map((g) => (
              <li key={g.id} class="rack-row">
                <Sprite id={`item.${g.item}`} size={32} />
                <div class="stock-info">
                  <div class="card-title">
                    {gearName(g)} {g.nick && <Stamp kind="warn">Infamous</Stamp>}
                  </div>
                  <div class="card-meta small">
                    Condition {pct(g.cond)} · {g.owners === 0 ? 'never owned' : `${g.owners} previous ${g.owners === 1 ? 'owner' : 'owners'}, all late`} · sold {num(g.sales)}×
                  </div>
                  {g.tales.length > 0 && <div class="tale small muted">“{g.tales.at(-1)}”</div>}
                </div>
                <div class="stock-ctrl">
                  <Tip body={() => ({ title: 'Second-hand price', lines: [...linesOf((l) => gearValue(sim, g, l)), { label: 'Your markup', op: 'x', value: shop.markup.used }] })}>
                    <span>{gold(usedPrice(sim, g))}</span>
                  </Tip>
                  <div class="row-actions">
                    <Buy small kind="plain" cost={restoreCost(g)} why={g.cond > 0.97 ? 'It’s as good as it’ll get.' : ''} onClick={() => act({ do: 'restore', gear: g.id }, true)}>
                      Polish
                    </Buy>
                    <Buy small kind="plain" costLabel={`+${gold(scrapValue(sim, g))}`} onClick={() => act({ do: 'scrap', gear: g.id }, true)}>
                      Scrap
                    </Buy>
                  </div>
                </div>
              </li>
            ))}
        </ul>
      </Section>
    </div>
  );
}
