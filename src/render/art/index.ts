/** Portraits: drawn in code from a description, in a spare moment or else the first time they're asked for. */
import { drawPerson, type PersonArt } from './people';

const urls = new Map<PersonArt, string>();

/** A URL for an <img>. */
export function portraitUrl(art: PersonArt): string {
  let url = urls.get(art);
  if (!url) {
    url = drawPerson(art).toDataURL();
    urls.set(art, url);
  }
  return url;
}

/** Safari still does without idle time. */
const spareMoment = (): Promise<void> =>
  new Promise((done) => void ('requestIdleCallback' in window ? requestIdleCallback(() => done()) : setTimeout(done, 60)));

const sittings = new Map<PersonArt, Promise<void>>();
let last = Promise.resolve();

/** Draws a portrait ahead of time, after any others in the queue, so that no page has to wait for its people. */
export function sitFor(art: PersonArt): Promise<void> {
  let sitting = sittings.get(art);
  if (!sitting) {
    sitting = last = last.then(spareMoment).then(async () => {
      if (urls.has(art)) return;
      const blob = await new Promise<Blob | null>((done) => drawPerson(art).toBlob(done));
      if (blob && !urls.has(art)) urls.set(art, URL.createObjectURL(blob));
    });
    sittings.set(art, sitting);
  }
  return sitting;
}
