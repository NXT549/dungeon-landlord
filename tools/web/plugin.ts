/**
 * What makes the web build installable and playable without a connection: a manifest, icons, and the service
 * worker that keeps a copy of the built files. Builds only: `npm run dev` never has them. Every path is
 * relative, because the game is served from a sub-folder.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { icon } from './icon.ts';

const SIZES = [192, 512];
/** What an iPhone's home screen uses. It ignores the manifest's icons. */
const APPLE = 180;

const MANIFEST = {
  name: 'Dungeon Landlord',
  short_name: 'Landlord',
  description: 'Start with one ale tap. End up owning the map.',
  // No `id`: it would be worked out from the host alone, and clash with other games there.
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#1a6169',
  theme_color: '#f2b632',
  categories: ['games'],
  icons: SIZES.flatMap((size) => ['any', 'maskable'].map((purpose) => ({ src: `icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose }))),
};

export function offline(): Plugin {
  return {
    name: 'dungeon-landlord:offline',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: `./icon-${APPLE}.png` }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: MANIFEST.short_name }, injectTo: 'head' },
    ],
    generateBundle(_, bundle) {
      if (!bundle['index.html']) this.error('The page isn’t in the bundle yet, so the service worker can’t list it.');
      for (const size of [...SIZES, APPLE]) this.emitFile({ type: 'asset', fileName: `icon-${size}.png`, source: icon(size) });
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify(MANIFEST, null, 2) });

      const template = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(template);
      const files = Object.keys(bundle).sort();
      for (const name of files) {
        const file = bundle[name]!;
        hash.update(name).update(file.type === 'chunk' ? file.code : file.source);
      }
      const fill = (text: string, mark: string, value: unknown): string => {
        if (text.split(mark).length !== 2) this.error(`tools/web/sw.js needs exactly one ${mark}`);
        return text.replace(mark, () => JSON.stringify(value));
      };
      // The page is kept as './', the address people open it at.
      const kept = files.map((name) => (name === 'index.html' ? './' : name));
      const source = fill(fill(template, '/*VERSION*/ null', hash.digest('hex').slice(0, 12)), '/*FILES*/ null', kept);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}
