/**
 * `npm run exe`: builds release/DungeonLandlord.exe, one Windows program with the whole game inside.
 *
 * The launcher (tools/exe/Launcher.cs) is compiled by the C# compiler that ships with Windows
 * (.NET Framework 4.8), so nothing needs installing. The icon is drawn here, in code, like the rest of
 * the game's art. Afterwards the exe runs its own self-test: a new game in a hidden browser.
 *
 *   npm run exe                  build the game, then the exe, then test it
 *   npm run exe -- --skip-vite   use dist/ as it is
 *   npm run exe -- --no-test     skip the self-test
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const OUT = 'release\\DungeonLandlord.exe';
const WORK = 'release\\.build';
const flags = process.argv.slice(2);

function fail(message: string): never {
  console.error(`\n${message}`);
  process.exit(1);
}

function main(): void {
  if (process.platform !== 'win32') fail('The exe is for Windows: it needs the C# compiler that comes with it.');
  process.chdir(ROOT);

  // 1. The game, built as for any static host.
  if (!flags.includes('--skip-vite')) {
    console.log('Building the game…');
    const vite = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { stdio: 'inherit' });
    if (vite.status !== 0) fail('The game build failed.');
  }
  if (!existsSync('dist/index.html')) fail('dist/index.html is missing: run without --skip-vite.');
  const hook = readFileSync('tools/exe/hook.js', 'utf8');
  if (hook.split('/*COPY*/null').length !== 2) fail('tools/exe/hook.js needs exactly one /*COPY*/null for the launcher to fill in.');
  if (!readFileSync('dist/index.html', 'utf8').includes('</head>')) fail('dist/index.html has no </head> for the launcher script.');

  // 2. The icon and the compiler's instructions.
  rmSync(WORK, { recursive: true, force: true });
  mkdirSync(WORK, { recursive: true });
  writeFileSync(join(WORK, 'icon.ico'), icon([16, 20, 24, 32, 40, 48, 64, 128, 256]));

  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]));
  const files = walk('dist');
  const csc = ['Framework64', 'Framework']
    .map((bits) => join(process.env.WINDIR ?? 'C:\\Windows', 'Microsoft.NET', bits, 'v4.0.30319', 'csc.exe'))
    .find((path) => existsSync(path));
  if (!csc) fail('No C# compiler found. It comes with .NET Framework 4.8, part of Windows 10 and 11.');

  // Every path is relative to the repo and free of spaces, so nothing in here needs quoting.
  const rsp = [
    '/nologo',
    '/target:winexe',
    '/optimize+',
    '/platform:anycpu',
    `/out:${OUT}`,
    `/win32icon:${WORK}\\icon.ico`,
    '/r:System.dll',
    '/r:System.Drawing.dll',
    '/r:System.Windows.Forms.dll',
    '/resource:tools\\exe\\hook.js,launcher/hook.js',
    ...files.map((file) => `/resource:${file},game/${relative('dist', file).split('\\').join('/')}`),
    'tools\\exe\\Launcher.cs',
  ];
  writeFileSync(join(WORK, 'csc.rsp'), rsp.join('\r\n'));

  // 3. The exe.
  console.log(`Compiling the launcher with ${files.length} game files inside…`);
  const compiled = spawnSync(csc, [`@${WORK}\\csc.rsp`], { encoding: 'utf8' });
  const said = `${compiled.stdout ?? ''}${compiled.stderr ?? ''}`.trim();
  if (compiled.status !== 0) fail(`The C# compiler said:\n${said}`);
  if (said) console.log(said);
  rmSync(WORK, { recursive: true, force: true });
  const size = statSync(OUT).size;
  console.log(`Built ${OUT} (${(size / 1024 / 1024).toFixed(1)} MB).`);

  // 4. Its self-test: a new game in a hidden browser, with a throwaway profile.
  if (!flags.includes('--no-test')) {
    console.log('Self-test…');
    const test = spawnSync(OUT, ['--self-test'], { encoding: 'utf8', timeout: 120_000 });
    const report = `${test.stdout ?? ''}${test.stderr ?? ''}`.trim();
    if (test.status !== 0) fail(report || `The self-test didn't finish (${test.error?.message ?? `exit code ${test.status}`}).`);
    console.log(report);
  }
}

// ---------------------------------------------------------------------------------------------------
// The icon: a cottage on its hex, in a 32-unit square. Light from the left, a hard shadow up and to the right
// ---------------------------------------------------------------------------------------------------

type Point = readonly [x: number, y: number];
/** An ink, and the corners of what it fills. */
type Piece = readonly [ink: number, corners: readonly Point[]];

const box = (x: number, y: number, w: number, h: number): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const hex = (r: number): Point[] => [[16, 16 - r], [16 + r * 0.9, 16 - r / 2], [16 + r * 0.9, 16 + r / 2], [16, 16 + r], [16 - r * 0.9, 16 + r / 2], [16 - r * 0.9, 16 - r / 2]];
/** Part of a disc, clockwise from the top, in turns. */
const disc = (x: number, y: number, r: number, from = 0, to = 1): Point[] =>
  Array.from({ length: 25 }, (_, i) => (from + ((to - from) * i) / 24) * 2 * Math.PI).map((a) => [x + r * Math.sin(a), y - r * Math.cos(a)]);
const tuft = (x: number, y: number): Piece => [0x5f8f47, [[x, y], [x + 0.15, y - 0.8], [x + 0.35, y - 0.2], [x + 0.65, y - 0.7], [x + 0.6, y]]];

/** From the bottom up. The favicon in index.html has the same shapes, and small icons have no room for more. */
const PLAIN: readonly Piece[] = [
  [0x12474e, hex(15)],
  [0x8cba66, hex(12.2)],
  [0xfffaf0, box(9, 14, 14, 9)],
  [0xdfcaa8, box(19, 14, 4, 9)],
  [0xc93a22, [[6.5, 15], [11.5, 7.5], [20.5, 7.5], [25.5, 15]]],
  [0x22202b, box(12, 18, 4, 5)],
];

/** Where the front of the roof starts and stops at a height. */
const roof = (y: number): [number, number] => [12.5 - ((y - 9) / 6.3) * 4.2, 19.2 + ((y - 9) / 6.3) * 1.4];
const TILES = [9, 10.3, 11.6, 12.9, 14.2].flatMap((y, row): Piece[] => {
  const [left, right] = roof(y + 0.65);
  const across = Array.from({ length: 12 }, (_, i) => left + 0.55 + (i + (row % 2) / 2) * 0.95).filter((x) => x < right - 0.3);
  return [...across.map((x): Piece => [0xa92f1a, box(x, y, 0.13, 1.3)]), ...(row ? [[0xa92f1a, box(roof(y)[0], y - 0.08, roof(y)[1] - roof(y)[0], 0.17)] as Piece] : [])];
});
const BEAMS = [10, 12.4, 16.2, 19.5].map((x): Piece => [0x7a4a2e, box(x, 15.3, 0.5, 7.2)]);
const FINE: readonly Piece[] = [
  // The tile, with a gold line round it.
  [0x12474e, hex(15)], [0xf2b632, hex(13.7)], [0x12474e, hex(13.1)], [0x8cba66, hex(12.4)], [0x9cc676, [[4.9, 19], [16, 24.6], [27.1, 19], [27.1, 22.2], [16, 28.4], [4.9, 22.2]]],
  tuft(6.2, 13.6), tuft(8.1, 11.4), tuft(10.6, 9.5), tuft(23.6, 11.4), tuft(25.3, 18.2), tuft(24.6, 22.6), tuft(21.9, 24.4), tuft(19.5, 26), tuft(5.7, 17.2), tuft(8, 23.6),
  // Shadows, then the path.
  [0x6b9b4e, [[10, 14.2], [14.2, 7.9], [20.9, 7.9], [26.4, 14.2], [24.7, 14.2], [24.7, 21.4], [23, 22.5]]], [0x6b9b4e, disc(9, 17, 2)],
  [0xe9d8b4, [[13, 22.5], [16, 22.5], [18.4, 27], [16, 28.4], [13.7, 27.1]]], [0xcdb98f, [[15.6, 22.5], [16, 22.5], [18.4, 27], [17.9, 27.3]]],
  [0xcdb98f, box(13.6, 23.7, 1.2, 0.25)], [0xcdb98f, box(14.6, 24.9, 1.3, 0.25)], [0xcdb98f, box(14.3, 26.2, 1.1, 0.25)],
  // The chimney, and breakfast.
  [0xf6ecd6, disc(18.6, 2.5, 1.25)], [0xe6d9bd, disc(18.6, 2.5, 1.25, 0, 0.5)], [0xf6ecd6, disc(16.7, 3.9, 1)], [0xe6d9bd, disc(16.7, 3.9, 1, 0, 0.5)], [0xf6ecd6, disc(15.3, 5.3, 0.7)],
  [0xc4beb0, box(13.7, 6.6, 1.4, 3)], [0x8f897e, box(15.1, 6.6, 0.8, 3)], [0x8f897e, box(13.7, 7.6, 1.4, 0.13)], [0x8f897e, box(13.7, 8.5, 1.4, 0.13)], [0x57524c, box(13.4, 6.1, 2.8, 0.55)],
  // The walls: plaster between timbers.
  [0xfffaf0, box(10, 15, 10, 7.5)], [0xdfcaa8, box(20, 15, 3, 7.5)], ...BEAMS,
  [0x7a4a2e, [[10.4, 18.6], [12.5, 15.8], [12.5, 16.5], [10.4, 19.3]]], [0x7a4a2e, box(10, 19.1, 2.6, 0.45)], [0x7a4a2e, box(16.4, 20.4, 3.3, 0.45)], [0x7a4a2e, box(10, 22, 10, 0.5)],
  [0x5c3520, box(20, 22, 3, 0.5)], [0x5c3520, box(22.55, 15.3, 0.45, 7.2)], [0x5c3520, box(20, 20.4, 3, 0.4)],
  // Two windows and a door.
  [0x5c3520, box(17, 16.9, 2.2, 2.7)], [0x1a6169, box(17.25, 17.15, 1.7, 2.2)], [0x7cc0ba, [[17.25, 17.15], [18.4, 17.15], [17.25, 18.9]]], [0x5c3520, box(18, 17.15, 0.2, 2.2)], [0x5c3520, box(17.25, 18.1, 1.7, 0.2)],
  [0xc93a22, box(16.9, 19.6, 2.4, 0.5)], [0x8cba66, disc(17.4, 19.6, 0.35)], [0xf2b632, disc(18.1, 19.5, 0.32)], [0x8cba66, disc(18.8, 19.6, 0.35)],
  [0x3c2417, box(20.8, 16.9, 1.3, 2.7)], [0x12474e, box(21, 17.15, 0.9, 2.2)],
  [0x5c3520, box(12.8, 17.7, 3.4, 4.8)], [0x22202b, box(13.15, 18.05, 2.7, 4.45)], [0x3a3646, box(14, 18.05, 0.13, 4.45)], [0x3a3646, box(14.9, 18.05, 0.13, 4.45)], [0xf2b632, disc(15.35, 20.4, 0.24)], [0xc4beb0, box(12.7, 22.4, 3.6, 0.45)],
  // The roof, over a line of shade.
  [0xdccaa9, box(10, 15.2, 10, 0.5)], [0xb79f78, box(20, 15.2, 3, 0.5)],
  [0xc93a22, [[8.3, 15.3], [12.5, 9], [19.2, 9], [20.6, 15.3]]], ...TILES, [0x8f2614, [[19.2, 9], [24.7, 15.3], [20.6, 15.3]]],
  [0x7a1f10, [[19.75, 11.55], [21.45, 11.55], [21.55, 11.7], [19.8, 11.7]]], [0x7a1f10, [[20.2, 13.4], [23.05, 13.4], [23.2, 13.55], [20.25, 13.55]]],
  [0xe0593f, box(12.3, 8.75, 7.1, 0.45)], [0x7a1f10, box(8.2, 15.2, 12.4, 0.3)], [0x5f180c, box(20.6, 15.2, 4.2, 0.3)],
  // A tree, and one of the tenants.
  [0x5c3520, box(7.1, 19, 0.75, 3.4)], [0x2f7350, disc(7.45, 17.9, 2.2)], [0x1f4a3d, disc(7.45, 17.9, 2.2, 0, 0.5)],
  [0x5a9a6c, disc(6.4, 17, 0.3)], [0x5a9a6c, disc(6.9, 18.3, 0.3)], [0x5a9a6c, disc(5.9, 18.5, 0.26)], [0x2f7350, disc(8.3, 17.2, 0.28)], [0x2f7350, disc(8.6, 18.6, 0.28)],
  [0x22202b, box(10.2, 24.2, 0.25, 0.9)], [0x22202b, box(11.5, 24.2, 0.25, 0.9)], [0xfffaf0, disc(10.9, 23.8, 0.85)], [0xfffaf0, disc(11.5, 23.9, 0.7)], [0xdfcaa8, disc(11.5, 23.9, 0.7, 0.1, 0.5)], [0x22202b, disc(10, 23.5, 0.42)],
];

/** RGBA pixels, top row first. Painted at eight times the size, then shrunk, for smooth edges. */
function draw(size: number): Uint8Array {
  const n = 8;
  const wide = size * n;
  const unit = wide / 32;
  // 0 is bare: none of the inks is quite black.
  const sheet = new Uint32Array(wide * wide);
  for (const [ink, corners] of size < 64 ? PLAIN : FINE) {
    const heights = corners.map(([, y]) => y * unit);
    for (let row = Math.floor(Math.min(...heights)); row < Math.max(...heights); row++) {
      // Where the outline crosses this row, in pairs. The ink goes between them.
      const y = (row + 0.5) / unit;
      const cross = corners
        .flatMap(([xj, yj], i) => {
          const [xi, yi] = corners.at(i - 1)!;
          return yi > y === yj > y ? [] : [xi + ((y - yi) / (yj - yi)) * (xj - xi)];
        })
        .sort((a, b) => a - b);
      for (let k = 0; k + 1 < cross.length; k += 2) sheet.fill(ink, row * wide + Math.round(cross[k] * unit), row * wide + Math.round(cross[k + 1] * unit));
    }
  }
  const px = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const [x, y] = [(i % size) * n, Math.floor(i / size) * n];
    const inks = Array.from({ length: n * n }, (_, k) => sheet[(y + Math.floor(k / n)) * wide + x + (k % n)]).filter((ink) => ink > 0);
    for (const [k, shift] of [16, 8, 0].entries()) px[i * 4 + k] = Math.round(inks.reduce((sum, ink) => sum + ((ink >> shift) & 255), 0) / Math.max(1, inks.length));
    px[i * 4 + 3] = Math.round((inks.length / (n * n)) * 255);
  }
  return px;
}

/** An .ico: plain bitmaps for the small sizes, PNG for 256, as Windows expects. */
function icon(sizes: number[]): Buffer {
  const images = sizes.map((size) => (size >= 256 ? png(size, draw(size)) : bitmap(size, draw(size))));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((size, k) => {
    const at = 6 + 16 * k;
    head[at] = size >= 256 ? 0 : size;
    head[at + 1] = size >= 256 ? 0 : size;
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(images[k].length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += images[k].length;
  });
  return Buffer.concat([head, ...images]);
}

/** A 32-bit bitmap as icons store it: rows bottom-up in BGRA, then a 1-bit transparency mask. */
function bitmap(size: number, rgba: Uint8Array): Buffer {
  const maskRow = Math.ceil(size / 32) * 4;
  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0);
  header.writeInt32LE(size, 4);
  header.writeInt32LE(size * 2, 8); // colour and mask, stacked
  header.writeUInt16LE(1, 12);
  header.writeUInt16LE(32, 14);
  header.writeUInt32LE(size * size * 4 + maskRow * size, 20);
  const colour = Buffer.alloc(size * size * 4);
  const mask = Buffer.alloc(maskRow * size);
  for (let y = 0; y < size; y++) {
    const row = size - 1 - y;
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const o = (row * size + x) * 4;
      colour[o] = rgba[i + 2];
      colour[o + 1] = rgba[i + 1];
      colour[o + 2] = rgba[i];
      colour[o + 3] = rgba[i + 3];
      if (rgba[i + 3] === 0) mask[row * maskRow + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  return Buffer.concat([header, colour, mask]);
}

function png(size: number, rgba: Uint8Array): Buffer {
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * size * 4, size * 4).copy(raw, y * stride + 1);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bits per channel
  ihdr[9] = 6; // RGBA
  const chunk = (type: string, data: Buffer): Buffer => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
    return Buffer.concat([head, data, crc]);
  };
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

main();
