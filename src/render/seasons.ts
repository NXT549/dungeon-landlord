/**
 * The seasons, as inks. Everything on the board, and every view of it, is drawn in these by name, as `var(--meadow)`, so a season
 * changes without anybody drawing anything again. The press looks them up here. Whatever is still drawn live finds them on the
 * page, where `wear` puts them. Custom properties are the one thing that reaches inside a <use>, which is why even what's in leaf
 * and what's under snow go through them.
 */
export type Inks = Readonly<Record<string, string>>;

/** Three kinds of broadleaf, --a, --b and --c, each in light, middle and dark. */
const SUMMER: Inks = {
  '--meadow': '#a9c96f', '--meadow-1': '#86ad4b', '--meadow-2': '#cbe297',
  '--soil': '#dcb070', '--soil-1': '#b98448', '--soil-2': '#8fa04a', '--loam': '#a8703f',
  '--forest': '#74b189', '--forest-1': '#4f9270', '--forest-2': '#9bd0b1',
  '--hills': '#c5d177', '--hills-1': '#a2b24e', '--hills-2': '#94a344', '--hill-l': '#b6c667', '--hill-d': '#93a84c', '--hill-c': '#dbe69c',
  '--mountain': '#d3b79c', '--mountain-1': '#b3937a', '--mountain-2': '#8d6f5c', '--rock-l': '#b8927c', '--rock-m': '#9c7663',
  '--rock-d': '#775749',
  '--mere': '#2f8c93', '--reed': '#22604a', '--shore': '#f3dfae',
  '--mist': '#efe4cb', '--track': '#f6ecd6', '--track-edge': '#b98e5c', '--sky': '#cfe6ea',
  '--al': '#6cb287', '--am': '#2f7d5b', '--ad': '#22604a',
  '--bl': '#c3d982', '--bm': '#8fae4c', '--bd': '#70903a',
  '--cl': '#8cc6a0', '--cm': '#4d9470', '--cd': '#357056',
  '--spring': 'hidden', '--summer': 'visible', '--autumn': 'hidden', '--winter': 'hidden', '--snow': 'hidden', '--bare': 'hidden',
  '--leaves': 'visible',
};

const SPRING: Inks = {
  ...SUMMER,
  '--sky': '#d2ebe4',
  '--meadow': '#b4d37c', '--meadow-1': '#8cb84f', '--meadow-2': '#dcefa9',
  '--forest': '#8cc495', '--forest-1': '#63a57c',
  '--hills': '#cfdd86',
  '--al': '#a5d68f', '--am': '#63ab66', '--ad': '#448a55',
  '--bl': '#dcec9c', '--bm': '#a9c75c', '--bd': '#83a646',
  '--cl': '#b4e0b0', '--cm': '#74ba80', '--cd': '#529768',
  '--spring': 'visible', '--summer': 'hidden',
};

const AUTUMN: Inks = {
  ...SUMMER,
  '--sky': '#f6dcb4',
  '--meadow': '#c7c56d', '--meadow-1': '#a49f45', '--meadow-2': '#e6dc94',
  '--soil': '#dba662', '--soil-2': '#b98a3a',
  '--forest': '#a9b27a', '--forest-1': '#838b52', '--forest-2': '#dfae62',
  '--hills': '#d8c777', '--hills-1': '#b49f4c', '--hills-2': '#a68f40', '--hill-l': '#cdbb62', '--hill-d': '#a99248', '--hill-c': '#efdf9c',
  '--reed': '#8a7a35',
  '--al': '#fbd97e', '--am': '#e9a93a', '--ad': '#c27f17',
  '--bl': '#f6b07a', '--bm': '#dd6f3c', '--bd': '#a94a22',
  '--cl': '#cfd27a', '--cm': '#a3a648', '--cd': '#7c8033',
  '--summer': 'hidden', '--autumn': 'visible',
};

const WINTER: Inks = {
  ...SUMMER,
  '--sky': '#d3dfe8', '--mist': '#dcdad2', '--track': '#f4efe4', '--track-edge': '#ab987f',
  '--meadow': '#e9f0ec', '--meadow-1': '#bccfcf', '--meadow-2': '#ffffff',
  '--soil': '#e6e0d3', '--soil-1': '#bfae97', '--soil-2': '#b9c3ab', '--loam': '#b79a7e',
  '--forest': '#d3e2dc', '--forest-1': '#a7c3bb', '--forest-2': '#ffffff',
  '--hills': '#e6ece2', '--hills-1': '#bccabf', '--hills-2': '#aebcae', '--hill-l': '#dfe8df', '--hill-d': '#b9cac4', '--hill-c': '#ffffff',
  '--mountain': '#dfe0de', '--mountain-1': '#b2b9bd', '--mountain-2': '#93999d', '--rock-l': '#b5d0da', '--rock-m': '#93b5c3',
  '--rock-d': '#6f98a9',
  '--mere': '#a9cdd6', '--reed': '#9a8f63', '--shore': '#f1ead9',
  '--summer': 'hidden', '--winter': 'visible', '--snow': 'visible', '--bare': 'visible', '--leaves': 'hidden',
};

/** A summer that hasn't been told when to stop. */
const DROUGHT: Inks = {
  ...SUMMER,
  '--sky': '#f7e6bd', '--mist': '#f1e3c2', '--track': '#fbf1d8', '--track-edge': '#c79a62',
  '--meadow': '#dccf86', '--meadow-1': '#bfa958', '--meadow-2': '#f2e8b6',
  '--soil': '#e6bd80', '--soil-1': '#c4904f', '--soil-2': '#c0a052', '--loam': '#b87d48',
  '--forest': '#b3b983', '--forest-1': '#8c9760', '--forest-2': '#d5cf9a',
  '--hills': '#e2d389', '--hills-1': '#c1ab57', '--hills-2': '#b39a49', '--hill-l': '#d6c573', '--hill-d': '#b59f50', '--hill-c': '#f3e8b0',
  '--mere': '#58a0a0', '--reed': '#9a8538', '--shore': '#f7e2ab',
  '--al': '#a9bf78', '--am': '#6f9457', '--ad': '#547a49',
  '--bl': '#e5d688', '--bm': '#bfa84b', '--bd': '#978237',
  '--cl': '#bcc98c', '--cm': '#89a05b', '--cd': '#6a8146',
};

/** Which set of inks a dry spell's printed in. */
export const DRY = 4;

/** In the order the calendar has them: 0 is spring. The last isn't on the calendar. */
export const SEASONS: readonly Inks[] = [SPRING, SUMMER, AUTUMN, WINTER, DROUGHT];

/** Puts a season on the page. */
export function wear(season: number): void {
  const root = document.documentElement;
  root.dataset.season = String(season);
  for (const [name, ink] of Object.entries(SEASONS[season]!)) root.style.setProperty(name, ink);
}
