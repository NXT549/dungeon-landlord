/** Everything you can put up, a kind at a time. Open one to see what it's for, and build it to be handed the pencil. */
import { useEffect, useRef } from 'preact/hooks';
import { setUi, ui } from '../../app/store';
import { B, BUILDABLE, BUILDINGS, CHARTERS, GOALS, GOODS, GREAT, TERRAINS, type BuildGroup, type BuildingDef, type BuildingId, type Condition, type GoodId, type TerrainId, type TownId } from '../../data';
import { Badge, type BadgeName } from '../../render/art/Badge';
import { Good } from '../../render/art/goods';
import { FOOT } from '../../render/board/geometry';
import { Posed } from '../../render/board/Goings';
import { Tile } from '../../render/board/Ground';
import { Works } from '../../render/board/buildings';
import type { Scene } from '../../render/board/news';
import { Occasion } from '../../render/board/occasions';
import { Print } from '../../render/Print';
import { still } from '../../render/still';
import { afford, allowed, bentOf, entries, fits, forecast, listed, lower, num, plural, priceToBuild, priceToImprove, sentence, shortfall, starter, type Line, type Sim } from '../../sim';
import { Amount, Away, Clears, Cost, Fact, Fold, Press } from '../bits';
import { Icon } from '../Icon';
import { a, bundle, marks as marksOf, tenth } from '../say';
import { Short } from '../Short';
import { Sum } from '../Tip';

const GROUPS: { id: BuildGroup; name: string; badge?: BadgeName; good?: GoodId }[] = [
  { id: 'food', name: 'Food', badge: 'food' },
  { id: 'homes', name: 'Homes', badge: 'bed' },
  { id: 'materials', name: 'Materials', good: 'timber' },
  { id: 'comfort', name: 'Comforts', badge: 'mood' },
  { id: 'trade', name: 'Trade', badge: 'wagon' },
  { id: 'crafts', name: 'Crafts', good: 'cloth' },
  { id: 'great', name: 'Works', badge: 'medal' },
];

interface PlotProps {
  on: TerrainId;
  what?: BuildingId | undefined;
  level?: number;
  stage?: number;
  variant?: number;
  busy?: boolean;
  hurt?: boolean;
  /** Whatever's going on there, and which town it's to do with. */
  scene?: Scene | undefined;
  town?: TownId | undefined;
}

/** A hex cut out of the board, with a building on it, or whatever's going on there, or both. */
export const Plot = still<PlotProps>(
  ({ on, what, level = 1, stage = 0, variant = 1, busy = false, hurt = false, scene, town }) => (
    <Print name={`plot ${what} ${on} ${level} ${stage} ${variant} ${busy} ${hurt} ${scene} ${town}`} class="plot" viewBox="-37.5 -45 75 82" over={24}>
      <path d="M36-17V17L0 34-36 17V-17L0-34z" fill="#22202b" fill-opacity="0.35" transform="translate(2.5 3)" />
      <Tile t={on} />
      <g transform={`translate(0 ${FOOT})`}>
        {what && <Works what={what} level={level} stage={stage} variant={variant} busy={busy} hurt={hurt} sails />}
        {scene && (
          <>
            <Occasion id={scene} town={town} />
            <Posed scene={scene} />
          </>
        )}
      </g>
    </Print>
  ),
);

/** Where it looks most at home, for its picture. */
const HOMELY: Partial<Record<BuildingId, TerrainId>> = { farm: 'soil', sheepfold: 'meadow' };
const groundFor = (d: BuildingDef): TerrainId => HOMELY[d.id] ?? d.terrain[0]!;

/** What it gets through in a day with every place filled, or nothing if it isn't that sort of place. */
function dayAt(sim: Sim, d: BuildingDef, lines?: Line[]) {
  if (!d.recipes) return null;
  const r = starter(sim, d.id)!;
  const [good, n] = entries(forecast(sim, d.id, null, lines))[0]!;
  const batches = n / entries(r.makes)[0]![1];
  return { r, good, n, uses: entries(r.uses ?? {}).map(([g, q]) => [g, q * batches] as const) };
}

/** What it's for, in one short line. */
function Does({ sim, d }: { sim: Sim; d: BuildingDef }) {
  const day = dayAt(sim, d);
  if (day) {
    return (
      <span class="does">
        <Amount good={day.good} n={tenth(day.n)} size={18} />
        {d.pick && (
          <>
            or <Good id={entries(d.recipes![1]!.makes)[0]![0]} size={18} />
          </>
        )}
        a day
      </span>
    );
  }
  return <>{d.does ?? (d.beds ? plural(d.beds, 'bed') : d.store ? `Room for ${d.store} more of everything` : `For homes within ${plural(d.reach!, 'hex', 'hexes')}`)}</>;
}

const ground = (d: BuildingDef): string =>
  `${listed(d.terrain.map((t) => lower(TERRAINS[t].name)), 'or')}${d.beside ? `, beside ${lower(TERRAINS[d.beside].name)}` : ''}`;

/** The rest of it, once it's been opened, and the button. */
function Particulars({ sim, d }: { sim: Sim; d: BuildingDef }) {
  const may = allowed(sim, d.id);
  const price = priceToBuild(sim, d.id);
  const have = sim.s.buildings.filter((b) => b.what === d.id).length;
  const on = ui.placing === d.id;
  const day = dayAt(sim, d);
  const born = d.recipes ? sim.s.settlers.filter((p) => bentOf(p) === d.id) : [];
  return (
    <>
      <p>{d.text}</p>
      <dl class="facts">
        <Fact name={d.stages ? 'To begin it' : 'Costs'} long>
          <Cost sim={sim} price={price} />
        </Fact>
        {d.stages?.map((x, i) => (
          <Fact key={x.name} name={x.name} long>
            <Cost sim={sim} price={priceToImprove(sim, { what: d.id, level: i + 1 })} />
          </Fact>
        ))}
        {d.stages && (
          <Fact name="Once it’s finished" long>
            {sentence(d.effects)}
          </Fact>
        )}
        {day && (
          <Fact
            name="Makes"
            long
            tip={() => {
              const lines: Line[] = [];
              dayAt(sim, d, lines);
              return (
                <Sum
                  title={`${day.r.uses ? `${bundle(day.r.uses)} into ` : ''}${bundle(day.r.makes)}, in ${day.r.hours} hours’ work`}
                  lines={lines}
                  total={`${tenth(day.n)} a day`}
                  note="With every place filled by somebody ordinary, before counting the ground it’s on and the walk to a store."
                />
              );
            }}
          >
            {tenth(day.n)} {lower(GOODS[day.good].name)} a day
          </Fact>
        )}
        {day && day.uses.length > 0 && (
          <Fact name="Uses" long tip="To make as much as that. It takes them from your stores.">
            {listed(day.uses.map(([g, q]) => `${tenth(q)} ${lower(GOODS[g].name)}`))}
          </Fact>
        )}
        <Clears sim={sim} it={d.id} />
        {d.beds && (
          <Fact name="Comfort" tip="Out of 100, before counting the neighbours. People are happier in better homes.">
            {d.comfort}%
          </Fact>
        )}
        {d.hands > 0 && (
          <Fact name="Work for" tip={`That’s ${marksOf(d.hands * sim.s.policy.wage)} a day in wages.`}>
            {plural(d.hands, 'settler')}
          </Fact>
        )}
        <Fact name="Upkeep" tip={`Marks a day for as long as it stands, whether or not anybody turns up${d.stages ? ', once it’s finished' : ''}.`}>
          {d.upkeep} a day
        </Fact>
        <Fact name="Takes" tip={`With one crew${d.stages ? ', and all the stages one after the other' : ''}. Up to ${B.HELPERS} settlers with nothing else to do will help.`}>
          {plural((d.stages ?? []).reduce((n, x) => n + x.crew, d.crew), 'day')}
        </Fact>
        {have > 0 && <Fact name="You have">{num(have)}</Fact>}
        {born.length > 0 && (
          <Fact name="Born to it" long tip={`${Math.round((B.BENT.pace - 1) * 100)}% quicker at it than anybody else would be, and they learn it ${B.BENT.learns} times as fast.`}>
            {born.length > 3 ? plural(born.length, 'settler') : listed(born.map((p) => p.name))}
          </Fact>
        )}
        <Fact name="Goes on" long>
          {ground(d)}
        </Fact>
      </dl>
      {!may.ok && d.rank <= sim.s.rank && <p class="soft">{may.why}</p>}
      {may.ok &&
        (!sim.s.land.some((_, at) => fits(sim, d.id, at).ok) ? (
          <p class="wont">Nothing on your land will do yet.</p>
        ) : (
          shortfall(sim, price) && (
            <p class="soft">
              <Short sim={sim} price={price} />
            </p>
          )
        ))}
      {may.ok && (
        <Press main can={afford(sim, price.marks, price.goods).ok} on={on} go={() => setUi({ placing: on ? null : d.id, picked: null, map: true })}>
          {on ? 'Placing it…' : `${d.stages ? 'Begin' : 'Build'} ${a(d.id)}`}
        </Press>
      )}
    </>
  );
}

const Deed = ({ sim, d, open }: { sim: Sim; d: BuildingDef; open: boolean }) => (
  <Fold
    class="deed"
    open={open}
    flip={() => setUi({ deed: open ? 'none' : d.id })}
    picture={<Plot what={d.id} on={groundFor(d)} level={d.stages ? 3 : 1} />}
    name={d.name}
    under={<Does sim={sim} d={d} />}
    end={open ? null : d.single && sim.s.buildings.some((b) => b.what === d.id) ? <small>You have one</small> : d.stages && !allowed(sim, d.id).ok ? null : <Cost brief sim={sim} price={priceToBuild(sim, d.id)} />}
  >
    <Particulars sim={sim} d={d} />
  </Fold>
);

/** The kind of building a goal's about, if it's about building something. */
export function groupFor(c: Condition): BuildGroup | undefined {
  if ('great' in c) return 'great';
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
    if (wants && !ui.placing) setUi({ group: wants, deed: null });
  }, [sim.s.goal]);
  // Until you've opened something yourself, whatever your steward has in mind is open.
  const open = ui.deed ?? (goal && 'built' in goal.done ? goal.done.built : 'none');
  const list = BUILDABLE.filter((d) => d.group === ui.group);
  const row = (d: BuildingDef) => <Deed key={d.id} sim={sim} d={d} open={open === d.id} />;
  return (
    <>
      <div class="groups" role="group" aria-label="Kinds of building">
        {GROUPS.filter((g) => g.id !== 'great' || sim.s.rank >= BUILDINGS[GREAT[0]!].rank).map((g) => (
          <button key={g.id} type="button" class={ui.group === g.id ? 'on' : ''} aria-pressed={ui.group === g.id} onClick={() => setUi({ group: g.id })}>
            {g.badge ? <Badge name={g.badge} size={26} /> : <Good id={g.good!} size={26} />}
            <span>{g.name}</span>
            {wants === g.id && ui.group !== g.id && <i class="dot" title="What your steward suggests" />}
          </button>
        ))}
      </div>
      <ul class={`list ${ui.group === 'great' ? 'tall' : ''}`}>{list.filter((d) => d.rank <= sim.s.rank).map(row)}</ul>
      {CHARTERS.map((c, rank) => {
        const later = list.filter((d) => d.rank === rank && rank > sim.s.rank);
        return (
          later.length > 0 && (
            <Away
              key={c.name}
              name={
                <>
                  <Icon name="lock" size={14} /> With a {lower(c.name)}: {listed(later.map((d) => lower(d.name)))}
                </>
              }
            >
              {() => <ul class="list">{later.map(row)}</ul>}
            </Away>
          )
        );
      })}
      <p class="footnote">{num(sim.plan.parcels)} hexes in your lease. To buy another, press it on the map.</p>
    </>
  );
}
