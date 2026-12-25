/** Drawing that would take too long to do all at once, done a little at a time, so that nothing else has to wait for it. */

/** Long work in short pieces. It could stop at any `yield`. */
export type Job = Generator<void, void>;

/** Gets it all done now. */
export function finish(job: Job): void {
  while (!job.next().done);
}

/** How long to go on for before the browser has its turn, for each kind of job. */
const WANTED_MS = 8;
const SPARE_MS = 4;

/** What somebody is waiting to see, and what they might want to see next. */
const wanted: Job[] = [];
const spare: Job[] = [];
let going = false;
let bell: MessageChannel | undefined;

function work(): void {
  const stop = performance.now() + (wanted.length > 0 ? WANTED_MS : SPARE_MS);
  do {
    const list = wanted.length > 0 ? wanted : spare;
    const [job] = list;
    if (!job) {
      going = false;
      return;
    }
    try {
      if (job.next().done) list.shift();
    } catch (e) {
      // One picture that won't print shouldn't stop the rest.
      list.shift();
      console.error('A picture failed:', e);
    }
  } while (performance.now() < stop);
  again();
}

/** Straight away, if somebody's waiting: the browser still gets to answer them and draw a frame first. Otherwise once a frame. */
function again(): void {
  if (wanted.length === 0) return void requestAnimationFrame(work);
  if (!bell) {
    bell = new MessageChannel();
    bell.port1.onmessage = work;
  }
  bell.port2.postMessage(null);
}

/** Puts a job in the queue, ahead of anything that can wait. `job.return()` calls it off. */
export function queue(job: Job, canWait = false): void {
  (canWait ? spare : wanted).push(job);
  if (going) return;
  going = true;
  again();
}

/** Somebody's waiting for one that could wait, after all. */
export function hurry(job: Job): void {
  const at = spare.indexOf(job);
  if (at >= 0) wanted.push(...spare.splice(at, 1));
}

/** How many pictures the browser's finishing off by itself. */
let waiting = 0;

/** Counts something as still being drawn until it's done, though there's nothing here to do about it. */
export async function waitFor<T>(it: Promise<T>): Promise<T> {
  waiting++;
  try {
    return await it;
  } finally {
    waiting--;
  }
}

/** Whether there's anything still to be drawn. */
export const drawing = (): boolean => going || waiting > 0;

/** Safari still does without idle time. */
const idle = (): Promise<void> =>
  new Promise((done) => void ('requestIdleCallback' in window ? requestIdleCallback(() => done()) : setTimeout(done, 60)));

/** A time when nobody's waiting to see anything. */
export async function spareMoment(): Promise<void> {
  do await idle();
  while (wanted.length > 0);
}
