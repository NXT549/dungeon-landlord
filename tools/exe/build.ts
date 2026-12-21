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
// The icon: index.html's favicon, a gold house with a door on a dark tile, in a 32-unit square
// ---------------------------------------------------------------------------------------------------

const HOUSE: readonly (readonly [number, number])[] = [[8, 26], [8, 12], [16, 6], [24, 12], [24, 26], [19, 26], [19, 19], [13, 19], [13, 26]];
const TILE = [0x24, 0x1a, 0x26] as const;
const GOLD = [0xff, 0xd5, 0x4a] as const;

function onTile(x: number, y: number): boolean {
  const r = 6;
  if (x < 0 || y < 0 || x > 32 || y > 32) return false;
  const cx = Math.min(Math.max(x, r), 32 - r);
  const cy = Math.min(Math.max(y, r), 32 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

function inHouse(x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = HOUSE.length - 1; i < HOUSE.length; j = i++) {
    const [xi, yi] = HOUSE[i];
    const [xj, yj] = HOUSE[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** RGBA pixels, top row first, with 8 × 8 samples per pixel for smooth edges. */
function draw(size: number): Uint8Array {
  const n = 8;
  const px = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let hits = 0;
      for (let sy = 0; sy < n; sy++) {
        for (let sx = 0; sx < n; sx++) {
          const u = ((x + (sx + 0.5) / n) * 32) / size;
          const v = ((y + (sy + 0.5) / n) * 32) / size;
          if (!onTile(u, v)) continue;
          const c = inHouse(u, v) ? GOLD : TILE;
          r += c[0];
          g += c[1];
          b += c[2];
          hits++;
        }
      }
      const i = (y * size + x) * 4;
      if (hits > 0) {
        px[i] = Math.round(r / hits);
        px[i + 1] = Math.round(g / hits);
        px[i + 2] = Math.round(b / hits);
      }
      px[i + 3] = Math.round((hits / (n * n)) * 255);
    }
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
