/**
 * What the web version needs to be put on a phone, and to open there without the internet: a manifest, icons, and a worker that keeps a
 * copy of the build. A plugin for Vite, which only the build uses, so none of it's there under `npm run dev`. The Windows program is all on
 * the player's device already, so tools/exe/build.ts leaves these files out, and the tags with them.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { picture, png } from './icon';

/** --teal-deep in style.css, which is what the page is until there's something on it. */
const TEAL = '#12474e';
const GROUND = 0x12474e;

const ICONS = {
  'icon-192.png': () => png(192, picture(192)),
  'icon-512.png': () => png(512, picture(512)),
  // Some phones cut their icons into circles, and others round the corners off.
  'icon-round.png': () => png(512, picture(512, 0.8, GROUND)),
  'icon-apple.png': () => png(180, picture(180, 0.92, GROUND)),
};

const MANIFEST = {
  name: 'Freehold',
  short_name: 'Freehold',
  description: 'A medieval colony, run at a profit. Lease an island, feed it, trade what it makes, and buy it off the King.',
  // All of these go by where this file is, which may be anywhere.
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: TEAL,
  theme_color: TEAL,
  categories: ['games', 'simulation', 'strategy'],
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icon-round.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

const TAGS = [
  { rel: 'manifest', href: './manifest.webmanifest' },
  { rel: 'apple-touch-icon', href: './icon-apple.png' },
];

/** The worker for one edition of the game: this page, and the files that go with it. */
export function worker(page: string, files: readonly string[]): string {
  const code = readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
  const list = [...files].sort();
  const edition = createHash('sha256').update([page, ...list].join('\n')).digest('hex').slice(0, 12);
  return code.replace("/*EDITION*/ ''", JSON.stringify(edition)).replace('/*FILES*/ []', JSON.stringify(list));
}

/** Whether a file in the build is only there for the sake of this. */
export const onlyForTheWeb = (file: string): boolean => file === 'sw.js' || file === 'manifest.webmanifest' || file in ICONS;
/** The page, without a word about any of it. */
export const plain = (page: string): string => page.replace(/\s*<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g, '');

export const offline = (): Plugin => ({
  name: 'offline',
  apply: 'build',
  transformIndexHtml: () => TAGS.map((attrs) => ({ tag: 'link', attrs, injectTo: 'head' as const })),
  generateBundle: {
    // Once there's a page to put in the box.
    order: 'post',
    handler(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') return this.error('There’s no index.html to keep a copy of.');
      const files = Object.keys(bundle).filter((file) => file !== 'index.html' && !file.endsWith('.map'));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: worker(String(index.source), files) });
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify(MANIFEST, null, 2) });
      for (const [fileName, draw] of Object.entries(ICONS)) this.emitFile({ type: 'asset', fileName, source: draw() });
    },
  },
});
