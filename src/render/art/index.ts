/** Portraits: drawn in code from a description, in a spare moment, or next of all if somebody's waiting to see them. */
import { useEffect, useState } from 'preact/hooks';
import { queue, spareMoment, waitFor } from '../spare';
import { drawSitter, type Sitter } from './people';

const urls = new Map<Sitter, string>();

/** A URL for an <img>, once the portrait's dry. */
export const portraitUrl = (art: Sitter): string | undefined => urls.get(art);

/** Turning a drawing into a picture is something a browser can do by itself, as long as nobody insists on having it this minute. */
async function dry(art: Sitter, c: HTMLCanvasElement): Promise<void> {
  const blob = await new Promise<Blob | null>((done) => c.toBlob(done));
  if (!urls.has(art)) urls.set(art, blob ? URL.createObjectURL(blob) : c.toDataURL());
}

const sittings = new Map<Sitter, Promise<void>>();
let last = Promise.resolve();

/** Draws a portrait ahead of time, after any others in the queue, so that no page has to wait for its people. */
export function sitFor(art: Sitter): Promise<void> {
  let sitting = sittings.get(art);
  if (!sitting) {
    sitting = last = last.then(spareMoment).then(() => (urls.has(art) ? undefined : dry(art, drawSitter(art))));
    sittings.set(art, sitting);
  }
  return sitting;
}

const rushed = new Map<Sitter, Promise<void>>();

/** Draws one as soon as whatever else is wanted has been, however long the queue is for the rest. */
function sitNow(art: Sitter): Promise<void> {
  let sitting = rushed.get(art);
  if (!sitting) {
    sitting = new Promise((done) => {
      queue(
        (function* () {
          if (urls.has(art)) return done();
          const c = drawSitter(art);
          yield;
          void waitFor(dry(art, c)).then(done);
        })(),
      );
    });
    rushed.set(art, sitting);
  }
  return sitting;
}

/** The same URL for a component, which is drawn again when there is one. Nothing on the page waits for a face. */
export function usePortrait(art: Sitter): string | undefined {
  const [, again] = useState(0);
  const url = urls.get(art);
  useEffect(() => {
    if (url) return;
    let watching = true;
    void sitNow(art).then(() => watching && again((n) => n + 1));
    return () => {
      watching = false;
    };
  }, [art, url]);
  return url;
}
