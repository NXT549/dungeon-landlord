/** Everything you can put up, a group at a time. Choosing one hands you the pencil. */
import { useEffect, useRef } from 'preact/hooks';
import { setUi, ui } from '../../app/store';
import { B, BUILDABLE, BUILDINGS, CHARTERS, GOALS, GOODS, TERRAINS, type BuildGroup, type BuildingDef, type BuildingId, type Condition, type GoodId, type TerrainId } from '../../data';
import { Badge, type BadgeName } from '../../render/art/Badge';
import { Good } from '../../render/art/goods';
import { FOOT } from '../../render/board/geometry';
import { Tile } from '../../render/board/Ground';
import { Works } from '../../render/board/buildings';
import { Print } from '../../render/Print';
import { still } from '../../render/still';
import { allowed, afford, entries, fits, forecast, listed, lower, num, plural, priceToBuild, short, starter, type Sim } from '../../sim';
import { Amount, Clears, Cost } from '../bits';
import { Icon } from '../Icon';
import { a, bundle, tenth } from '../say';
import { Sum, Tip } from '../Tip';

const GROUPS: { id: BuildGroup; name: string; badge?: BadgeName; good?: GoodId; band: string }[] = [
  { id: 'food', name: 'Food', badge: 'food', band: '#ecc46f' },
  { id: 'homes', name: 'Homes', badge: 'bed', band: '#ee9a86' },
  { id: 'materials', name: 'Materials', good: 'timber', band: '#d2a77c' },
  { id: 'comfort', name: 'Comforts', badge: 'mood', band: '#a9cf8b' },
  { id: 'trade', name: 'Trade', badge: 'wagon', band: '#8cc7c0' },
  { id: 'crafts', name: 'Crafts', good: 'cloth', band: '#b9a9dc' },
];
export const bandOf = (g: BuildGroup): string => GROUPS.find((x) => x.id === g)!.band;

/** A building on the ground it likes best, cut out of the board. */
export const Plot = still<{ what: BuildingId; on: TerrainId; level?: number; stage?: number; variant?: number; busy?: boolean; hurt?: boolean }>(
  ({ what, on, level = 1, stage = 0, variant = 1, busy = false, hurt = false }) => (
    <Print name={`plot ${what} ${on} ${level} ${stage} ${variant} ${busy} ${hurt}`} class="plot" viewBox="-37.5 -45 75 82" over={24}>
      <path d="M36-17V17L0 34-36 17V-17L0-34z" fill="#22202b" fill-opacity="0.35" transform="translate(2.5 3)" />
      <Tile t={on} />
      <g transform={`translate(0 ${FOOT})`}>
        <Works what={what} level={level} stage={stage} variant={variant} busy={busy} hurt={hurt} sails />
      </g>
    </Print>
  ),
);

/** Where it looks most at home, for its picture. */
const HOMELY: Partial<Record<BuildingId, TerrainId>> = { farm: 'soil', sheepfold: 'meadow' };
const groundFor = (d: BuildingDef): TerrainId => HOMELY[d.id] ?? d.terrain[0]!;

/** What it does, in pictures. */
function Does({ sim, d }: { sim: Sim; d: BuildingDef }) {
  if (d.recipes) {
    const r = starter(sim, d.id)!;
    const uses = entries(r.uses ?? {});
    const [g, n] = entries(forecast(sim, d.id, null))[0]!;
    const per = n / entries(r.makes)[0]![1];
    return (
      <Tip
        class="does"
        tip={() => {
          const lines: Parameters<typeof forecast>[3] = [];
          forecast(sim, d.id, null, lines);
          return (
            <Sum
              title={`${r.uses ? `${bundle(r.uses)} into ` : ''}${bundle(r.makes)}, in ${r.hours} hours’ work`}
              lines={lines}
              total={`${tenth(n)} a day`}
              note="With every place filled by somebody ordinary, before counting the ground it’s on and the walk to a store."
            />
          );
        }}
      >
        {uses.map(([u, q]) => (
          <Amount key={u} good={u} n={tenth(q * per)} />
        ))}
        {uses.length > 0 && <Icon name="go" size={12} />}
        <Amount good={g} n={tenth(n)} />
        {d.pick && (
          <>
            <span class="or">or</span>
            <Good id={entries(d.recipes[1]!.makes)[0]![0]} size={20} />
          </>
        )}
        <span class="soft">a day</span>
      </Tip>
    );
  }
  if (d.beds) {
    return (
      <span class="does">
        <Badge name="bed" size={22} /> {plural(d.beds, 'bed')}, {d.comfort}% comfortable
      </span>
    );
  }
  if (d.store) {
    return (
      <span class="does">
        <Badge name="house" size={22} /> Room for {d.store} more of everything
      </span>
    );
  }
  if (d.reach) {
    return (
      <span class="does">
        <Badge name="mood" size={22} /> Homes within {plural(d.reach, 'hex', 'hexes')}
      </span>
    );
  }
  return null;
}

function Deed({ sim, d }: { sim: Sim; d: BuildingDef }) {
  const may = allowed(sim, d.id);
  const price = priceToBuild(d.id);
  const can = may.ok && afford(sim, price.marks, price.goods).ok;
  const have = sim.s.buildings.filter((b) => b.what === d.id).length;
  const on = ui.placing === d.id;
  const room = sim.s.land.some((_, at) => fits(sim, d.id, at).ok);
  const choose = (): void => setUi({ placing: on ? null : d.id, picked: null, map: true });
  return (
    <article class={`deed ${may.ok ? '' : 'locked'} ${on ? 'chosen' : ''}`} style={{ '--c': bandOf(d.group) }}>
      <header>
        <h3>{d.name}</h3>
        {have > 0 && <span class="have">{have} built</span>}
      </header>
      <Plot what={d.id} on={groundFor(d)} />
      <div class="deed-main">
        <p>{d.text}</p>
        <Does sim={sim} d={d} />
        <small class="deed-terms">
          <Clears sim={sim} it={d.id} />
          <Tip tip="Marks a day for as long as it stands, whether or not anybody turns up.">{d.upkeep} upkeep</Tip>
          {d.hands > 0 && <Tip tip={`It has work for ${plural(d.hands, 'settler')}, at the usual wage.`}>{plural(d.hands, 'hand')}</Tip>}
          <Tip tip={`Days to put up with one crew. Up to ${B.HELPERS} settlers with nothing else to do will help.`}>{plural(d.crew, 'day')} to build</Tip>
          <span>
            {ground(d)}
            {may.ok && !room && (
              <>
                . <b class="wont">Nothing on your land will do yet.</b>
              </>
            )}
          </span>
        </small>
      </div>
      {may.ok ? (
        <button type="button" class={`ticket ${can ? 'can' : ''}`} aria-pressed={on} onClick={choose}>
          <Cost sim={sim} price={price} />
          <b>
            {on ? 'Placing…' : 'Build'}
            <span class="sr"> {a(d.id)}</span>
          </b>
        </button>
      ) : (
        <p class="deed-lock">
          <Icon name="lock" size={16} /> {d.rank > sim.s.rank ? `Takes a ${lower(CHARTERS[d.rank]!.name)}` : 'You have the only one you’ll need'}
        </p>
      )}
    </article>
  );
}

const ground = (d: BuildingDef): string => {
  const on = d.terrain.map((t) => lower(TERRAINS[t].name));
  return `Goes on ${listed(on, 'or')}${d.beside ? `, beside ${lower(TERRAINS[d.beside].name)}` : ''}`;
};

/** The page a goal is on, if it's about building something. */
function groupFor(c: Condition): BuildGroup | undefined {
  if ('built' in c) return BUILDINGS[c.built].group;
  return 'made' in c ? BUILDABLE.find((d) => d.recipes?.some((r) => c.made in r.makes))?.group : undefined;
}

export function Build({ sim }: { sim: Sim }) {
  const goal = GOALS[sim.s.goal];
  const wants = goal && groupFor(goal.done);
  const last = useRef(sim.s.goal);
  useEffect(() => {
    // A new suggestion turns to the page it's on, unless you're in the middle of something.
    if (last.current === sim.s.goal) return;
    last.current = sim.s.goal;
    if (wants && !ui.placing) setUi({ group: wants });
  }, [sim.s.goal]);
  const list = BUILDABLE.filter((d) => d.group === ui.group);
  const lacking = short(sim);
  return (
    <>
      <div class="groups" role="group" aria-label="Kinds of building">
        {GROUPS.map((g) => (
          <button key={g.id} type="button" class={ui.group === g.id ? 'on' : ''} aria-pressed={ui.group === g.id} onClick={() => setUi({ group: g.id })} style={{ '--c': g.band }}>
            {g.badge ? <Badge name={g.badge} size={28} /> : <Good id={g.good!} size={28} />}
            <span>{g.name}</span>
            {wants === g.id && ui.group !== g.id && <i class="dot" title="What your steward suggests" />}
          </button>
        ))}
      </div>
      {list.map((d) => (
        <Deed key={d.id} sim={sim} d={d} />
      ))}
      {lacking.length > 0 && <p class="footnote">You’re out of {lacking.map((g) => lower(GOODS[g].name)).join(', ')}.</p>}
      <p class="footnote">{num(sim.plan.parcels)} hexes in your lease. Press one to see what could go there, or one outside it to buy the deed.</p>
    </>
  );
}
