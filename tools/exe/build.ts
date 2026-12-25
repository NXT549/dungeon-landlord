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
import { ico } from '../icon';
import { onlyForTheWeb, plain } from '../offline';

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
  const page = readFileSync('dist/index.html', 'utf8');
  if (!page.includes('</head>')) fail('dist/index.html has no </head> for the launcher script.');

  // 2. The icon and the compiler's instructions.
  rmSync(WORK, { recursive: true, force: true });
  mkdirSync(WORK, { recursive: true });
  writeFileSync(join(WORK, 'icon.ico'), ico([16, 20, 24, 32, 40, 48, 64, 128, 256]));
  // It's all on this computer already, and it has a window, so there's nothing to install and no copy to keep.
  writeFileSync(join(WORK, 'index.html'), plain(page));

  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]));
  const files = walk('dist').filter((file) => file !== join('dist', 'index.html') && !onlyForTheWeb(relative('dist', file)));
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
    `/resource:${WORK}\\index.html,game/index.html`,
    ...files.map((file) => `/resource:${file},game/${relative('dist', file).split('\\').join('/')}`),
    'tools\\exe\\Launcher.cs',
  ];
  writeFileSync(join(WORK, 'csc.rsp'), rsp.join('\r\n'));

  // 3. The exe.
  console.log(`Compiling the launcher with ${files.length + 1} game files inside…`);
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

main();
