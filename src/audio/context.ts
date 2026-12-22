/**
 * The one AudioContext that the effects and the music share. Browsers only allow it to start after a tap or
 * a key press. It sleeps while the page is hidden, or when nobody wants any sound, so it costs nothing then.
 */
let ctx: AudioContext | null = null;
let wanted = true;

export const audio = (): AudioContext | null => ctx;
export const audible = (): boolean => ctx !== null && ctx.state === 'running';

function settle(): void {
  if (!ctx || ctx.state === 'closed') return;
  const awake = wanted && document.visibilityState === 'visible';
  // Either can be refused, for instance before the first tap. The next tap tries again.
  if (awake && ctx.state !== 'running') ctx.resume().catch(() => undefined);
  else if (!awake && ctx.state === 'running') ctx.suspend().catch(() => undefined);
}

/** Call from a tap or a key press. Safe to call often. */
export function unlockAudio(): void {
  if (!wanted) return;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      document.addEventListener('visibilitychange', settle);
    }
    settle();
  } catch {
    ctx = null;
  }
}

/** Whether anything at all is switched on. */
export function wantAudio(on: boolean): void {
  if (on === wanted) return;
  wanted = on;
  settle();
}

/** A second of hiss, for brushes, thumps and coins. */
export function hiss(c: BaseAudioContext): AudioBuffer {
  const buffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}
