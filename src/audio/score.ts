/**
 * The composer. It writes one bar at a time and never runs out: a piece has a key, a pace and two tunes of
 * its own, plays them in the order any parlour song would, then stops for breath before the next. Nothing
 * here makes a noise, or knows about the browser: music.ts plays what this writes.
 */

/** `lean` turns whatever is playing minor and brings in the drum. */
export type Mood = 'home' | 'lean';
export type Voice = 'bell' | 'pluck' | 'bass' | 'brush' | 'drum';

export interface Note {
  voice: Voice;
  /** Beats from the start of the bar. */
  at: number;
  /** MIDI number: 60 is middle C. The brush and the drum ignore it. */
  pitch: number;
  /** Beats it's held for. */
  long: number;
  /** 0 to 1. */
  loud: number;
}

export interface Bar {
  notes: Note[];
  /** How long it lasts, and how long a beat is, in seconds. */
  seconds: number;
  beat: number;
}

type Rand = () => number;

/** Semitones above the key note. The first is the root, for the bass. No two sit side by side, so any of them can be the tune. */
const CHORDS = {
  I: [0, 4, 7, 9],
  ii: [2, 5, 9, 0],
  iii: [4, 7, 11, 2],
  IV: [5, 9, 0, 2],
  V: [7, 11, 2, 5],
  vi: [9, 0, 4, 7],
  // A touch of rain, borrowed from the minor.
  iv: [5, 8, 0, 2],
  i: [0, 3, 7, 10],
  m4: [5, 8, 0, 3],
  m6: [8, 0, 3, 5],
  m7: [10, 2, 5, 8],
} as const;
type Chord = keyof typeof CHORDS;

const SCALES: Record<Mood, readonly number[]> = { home: [0, 2, 4, 5, 7, 9, 11], lean: [0, 2, 3, 5, 7, 8, 10] };

/** Eight bars each. The tune comes home at the end of a verse, and hangs in the air at the end of a middle. */
const VERSES: Record<Mood, readonly (readonly Chord[])[]> = {
  home: [
    ['I', 'vi', 'ii', 'V', 'I', 'vi', 'V', 'I'],
    ['I', 'IV', 'I', 'V', 'I', 'IV', 'V', 'I'],
    ['I', 'iii', 'IV', 'V', 'vi', 'IV', 'V', 'I'],
    ['I', 'I', 'IV', 'iv', 'I', 'ii', 'V', 'I'],
  ],
  lean: [
    ['i', 'm7', 'm6', 'V', 'i', 'm7', 'V', 'i'],
    ['i', 'm4', 'i', 'V', 'i', 'm4', 'V', 'i'],
    ['i', 'i', 'm6', 'm7', 'i', 'm6', 'V', 'i'],
  ],
};
const MIDDLES: Record<Mood, readonly (readonly Chord[])[]> = {
  home: [
    ['IV', 'I', 'IV', 'I', 'IV', 'iii', 'ii', 'V'],
    ['vi', 'iii', 'IV', 'I', 'vi', 'ii', 'IV', 'V'],
    ['IV', 'iv', 'I', 'vi', 'ii', 'ii', 'V', 'V'],
  ],
  lean: [
    ['m6', 'm7', 'i', 'i', 'm6', 'm7', 'V', 'V'],
    ['m4', 'i', 'm4', 'i', 'm6', 'm4', 'V', 'V'],
  ],
};

/** Where notes fall in a bar, as [beat, length]. */
const RHYTHMS: Record<3 | 4, readonly (readonly (readonly [number, number])[])[]> = {
  3: [
    [[0, 2], [2, 1]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 1.5], [1.5, 0.5], [2, 1]],
    [[0, 3]],
    [[1, 1], [2, 1]],
  ],
  4: [
    [[0, 2], [2, 2]],
    [[0, 1.5], [1.5, 0.5], [2, 2]],
    [[0, 1], [1, 1], [2, 2]],
    [[0, 3], [3, 1]],
    [[1, 1], [2, 1], [3, 1]],
  ],
};

/** A tune is two bars long: where its notes fall, and which step of the scale each one leans towards. */
type Tune = { at: number; long: number; step: number }[][];

interface Piece {
  key: number;
  beats: 3 | 4;
  beat: number;
  lead: 'bell' | 'pluck';
  tunes: { verse: Tune; middle: Tune };
  /** Which of the chord lists it uses. A mood with fewer wraps round. */
  verse: number;
  middle: number;
}

type Part = 'intro' | 'verse' | 'again' | 'middle' | 'outro' | 'rest';
const FORM: readonly Part[] = ['intro', 'verse', 'again', 'middle', 'again', 'outro', 'rest'];
const BARS: Record<Part, number> = { intro: 4, verse: 8, again: 8, middle: 8, outro: 4, rest: 4 };
/** The mood can change this often, in bars, so it always turns on a phrase. */
const TURN = 4;

const pick = <T>(rand: Rand, from: readonly T[]): T => from[Math.floor(rand() * from.length)]!;
const mod12 = (n: number): number => ((n % 12) + 12) % 12;

function writeTune(rand: Rand, beats: 3 | 4, start: number): Tune {
  let step = start;
  const first = pick(rand, RHYTHMS[beats]);
  return [first, pick(rand, RHYTHMS[beats].filter((r) => r !== first))].map((rhythm) =>
    rhythm.map(([at, long]) => {
      const here = step;
      // Mostly by step, now and then a skip, and back towards the middle if it strays.
      step += (rand() < 0.75 ? 1 : 2) * (rand() < (here > start + 2 ? 0.2 : here < start - 2 ? 0.8 : 0.5) ? 1 : -1);
      return { at, long, step: here };
    }),
  );
}

function newPiece(rand: Rand, last?: Piece): Piece {
  const beats = rand() < 0.65 ? 3 : 4;
  return {
    // Never the same key twice running, so a new piece sounds like one.
    key: pick(rand, [-5, -3, 0, 2, 5].filter((k) => k !== last?.key)),
    beats,
    beat: 60 / (beats === 3 ? 88 + rand() * 16 : 76 + rand() * 12),
    lead: last?.lead === 'bell' ? 'pluck' : 'bell',
    tunes: { verse: writeTune(rand, beats, 9), middle: writeTune(rand, beats, 11) },
    verse: Math.floor(rand() * 12),
    middle: Math.floor(rand() * 12),
  };
}

/** The nearest pitch to `near` that belongs to the chord. */
function settle(near: number, key: number, chord: readonly number[]): number {
  for (let d = 0; d < 12; d++) for (const p of [near - d, near + d]) if (chord.includes(mod12(p - key))) return p;
  return near;
}

/** Whether a pitch sits right beside a note of the chord without being in it. Fine in passing, sour when held. */
export const rubs = (pitch: number, key: number, chord: readonly number[]): boolean => {
  const n = mod12(pitch - key);
  return !chord.includes(n) && (chord.includes(mod12(n - 1)) || chord.includes(mod12(n + 1)));
};

/** A composer with its own supply of chance. `next` writes the bar after the last one. */
export function composer(rand: Rand): { next: (mood: Mood) => Bar } {
  let piece = newPiece(rand);
  let part = 0;
  let bar = 0;
  let mood: Mood = 'home';

  const next = (wanted: Mood): Bar => {
    if (bar % TURN === 0) mood = wanted;
    const { key, beats, beat, lead } = piece;
    const name = FORM[part]!;
    const notes: Note[] = [];
    const add = (voice: Voice, at: number, pitch: number, long: number, loud: number): void => {
      // Nobody plays exactly on the beat, or equally hard twice.
      notes.push({ voice, at: Math.max(0, at + (rand() - 0.5) * 0.03), pitch, long, loud: loud * (0.88 + rand() * 0.12) });
    };

    if (name !== 'rest') {
      const lists = name === 'middle' ? MIDDLES[mood] : VERSES[mood];
      const list = lists[(name === 'middle' ? piece.middle : piece.verse) % lists.length]!;
      // An ending borrows the last four bars of the verse, and an introduction the first four.
      const chord = CHORDS[list[name === 'outro' ? bar + 4 : bar]!];
      const root = 60 + key;
      const closing = name === 'outro' && bar === BARS.outro - 1;

      // The bass: the root, and the fifth on alternate bars.
      const low = 36 + mod12(key + (bar % 2 === 1 && !closing && name !== 'intro' ? chord[2] : chord[0]));
      add('bass', 0, low < 41 ? low + 12 : low, closing ? beats : beats === 3 ? 1.6 : 1.8, 0.8);
      if (beats === 4 && !closing) add('bass', 2, low < 41 ? low + 12 : low, 1.5, 0.55);

      // The chords, underneath: oom-pah-pah, or a slow ripple for the middle and the last bar.
      const inner = chord.map((c) => 55 + mod12(root + c - 55)).sort((a, b) => a - b);
      if (closing) inner.forEach((p, i) => add('pluck', i * 0.12, p, beats, 0.34));
      else if (name === 'middle') inner.slice(0, beats).forEach((p, i) => add('pluck', i + (i === 0 ? 0.02 : 0), p, 1.5, 0.3));
      else for (const at of beats === 3 ? [1, 2] : [1, 3]) for (const p of inner.slice(at === 1 ? 0 : 1, at === 1 ? 2 : 3)) add('pluck', at, p, 0.8, at === 1 ? 0.28 : 0.22);

      // A brush keeps time once the tune has settled in.
      if (name === 'again' || name === 'middle') for (let b = 1; b < beats; b++) add('brush', b, 0, 0.3, b === 1 ? 0.5 : 0.35);
      if (mood === 'lean' && !closing) {
        add('drum', 0, 0, 1, 0.8);
        add('drum', beats - 0.5, 0, 0.5, 0.35);
        if (bar % 2 === 1) add('drum', beats - 1, 0, 0.5, 0.45);
      }

      // The tune. It's said, said again, and the last two bars of eight answer it with one long note.
      if (name === 'verse' || name === 'again' || name === 'middle') {
        const tune = name === 'middle' ? piece.tunes.middle : piece.tunes.verse;
        const scale = SCALES[mood];
        const down = mood === 'lean' ? 12 : 0;
        const pitchOf = (step: number): number => root + 12 * Math.floor(step / 7) + scale[((step % 7) + 7) % 7]! - down;
        if (bar === 7) {
          add(lead, 0, settle(name === 'middle' ? pitchOf(11) : pitchOf(7), key, name === 'middle' ? chord : [0]), beats, 0.62);
        } else {
          const line = tune[bar % 2]!;
          line.forEach((n, i) => {
            // The second time through, a note may be left out or lean the other way.
            if (name === 'again' && i > 0 && rand() < 0.15) return;
            const lean = name === 'again' && i > 0 && rand() < 0.25 ? 1 : 0;
            const step = n.step + lean + (bar >= 4 && bar < 6 ? 1 : 0);
            const near = pitchOf(step);
            const strong = i === 0 || n.at === 2 || (n.long >= 1 && rubs(near, key, chord));
            add(lead, n.at, strong ? settle(near, key, chord) : near, n.long, i === 0 ? 0.66 : 0.52);
          });
          // A little chime an octave up, answering a gap.
          if (name === 'again' && bar % 4 === 3 && rand() < 0.6) add('bell', beats - 1, settle(root + 21 - down, key, chord), 1, 0.2);
        }
      }
    }

    // It slows into the end of a piece.
    const drag = name === 'outro' && bar >= BARS.outro - 2 ? 1.12 : 1;
    if (++bar === BARS[name]) {
      bar = 0;
      part = (part + 1) % FORM.length;
      if (part === 0) piece = newPiece(rand, piece);
    }
    notes.sort((a, b) => a.at - b.at);
    return { notes, beat: beat * drag, seconds: beat * drag * beats };
  };
  return { next };
}
