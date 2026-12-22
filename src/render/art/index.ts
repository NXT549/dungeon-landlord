/** Portraits: drawn in code from a description in src/data, in a spare moment or else the first time they're asked for. */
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

/** Safari still does without idle time. */
const spareMoment = (): Promise<void> =>
  new Promise((done) => void ('requestIdleCallback' in window ? requestIdleCallback(() => done()) : setTimeout(done, 60)));

const sittings = new Map<CreatureArt, Promise<void>>();
let last = Promise.resolve();

/** Draws a portrait ahead of time, after any others in the queue, so that no page has to wait for its staff. */
export function sitFor(art: CreatureArt): Promise<void> {
  let sitting = sittings.get(art);
  if (!sitting) {
    sitting = last = last.then(spareMoment).then(async () => {
      if (urls.has(art)) return;
      const blob = await new Promise<Blob | null>((done) => drawCreature(art).toBlob(done));
      if (blob && !urls.has(art)) urls.set(art, URL.createObjectURL(blob));
    });
    sittings.set(art, sitting);
  }
  return sitting;
}

type Crop = [x: number, y: number, across: number];

const FACES: Partial<Record<CreatureArt['body'], Crop>> = {
  small: [11, 12, 42],
  bones: [11, 2, 42],
  rat: [22, 20, 42],
  mushroom: [8, 12, 48],
  golem: [9, 0, 46],
  tentacle: [10, 8, 44],
  dragon: [22, 3, 42],
  goose: [22, 3, 40],
};

/** The square of the 64 x 72 portrait with the face in it, for a passport photograph. */
export const faceOf = (art: CreatureArt): Crop => FACES[art.body] ?? [10, 4, 44];
