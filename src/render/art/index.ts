/** Portraits: drawn in code from a description in src/data, the first time they're asked for. */
import type { CreatureArt } from '../../data/types';
import { drawCreature } from './creatures';

const urls = new Map<CreatureArt, string>();

/** A URL for an <img>. */
export function portraitUrl(art: CreatureArt): string {
  let url = urls.get(art);
  if (!url) {
    url = drawCreature(art).toDataURL();
    urls.set(art, url);
  }
  return url;
}
