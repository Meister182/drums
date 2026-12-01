import { beatsPerBar, isCompound, type Sub, type SigId } from './pattern';

/** One written symbol in a beat: a note or a rest, with its length in steps. */
export type Token = { start: number; len: number; rest: boolean; duration: string; dots: number };

type Table = { len: number; duration: string; dots: number }[];

// Note values a beat can be written with, longest first, keyed by steps per beat.
const SIMPLE: Record<number, Table> = {
  1: [{ len: 1, duration: 'q', dots: 0 }],
  2: [
    { len: 2, duration: 'q', dots: 0 },
    { len: 1, duration: '8', dots: 0 },
  ],
  3: [
    { len: 2, duration: 'q', dots: 0 },
    { len: 1, duration: '8', dots: 0 },
  ],
  4: [
    { len: 4, duration: 'q', dots: 0 },
    { len: 3, duration: '8', dots: 1 },
    { len: 2, duration: '8', dots: 0 },
    { len: 1, duration: '16', dots: 0 },
  ],
  8: [
    { len: 8, duration: 'q', dots: 0 },
    { len: 6, duration: '8', dots: 1 },
    { len: 4, duration: '8', dots: 0 },
    { len: 3, duration: '16', dots: 1 },
    { len: 2, duration: '16', dots: 0 },
    { len: 1, duration: '32', dots: 0 },
  ],
};

const COMPOUND: Record<number, Table> = {
  1: [{ len: 1, duration: 'q', dots: 1 }],
  3: [
    { len: 3, duration: 'q', dots: 1 },
    { len: 2, duration: 'q', dots: 0 },
    { len: 1, duration: '8', dots: 0 },
  ],
  6: [
    { len: 6, duration: 'q', dots: 1 },
    { len: 4, duration: 'q', dots: 0 },
    { len: 3, duration: '8', dots: 1 },
    { len: 2, duration: '8', dots: 0 },
    { len: 1, duration: '16', dots: 0 },
  ],
};

// Twelve per beat is written as a 12:8 group of 32nds.
const TWELVE: Table = [
  { len: 8, duration: 'q', dots: 0 },
  { len: 4, duration: '8', dots: 0 },
  { len: 2, duration: '16', dots: 0 },
  { len: 1, duration: '32', dots: 0 },
];

// Sub 6 in simple time is written as sextuplet sixteenths.
const SEXTUPLET: Table = [
  { len: 4, duration: 'q', dots: 0 },
  { len: 2, duration: '8', dots: 0 },
  { len: 1, duration: '16', dots: 0 },
];

export function tupletOf(sig: SigId, sub: Sub): { num: number; occupied: number } | null {
  if (isCompound(sig)) return null;
  if (sub === 3) return { num: 3, occupied: 2 };
  if (sub === 6) return { num: 6, occupied: 4 };
  if (sub === 12) return { num: 12, occupied: 8 };
  return null;
}

function tableFor(sig: SigId, sub: Sub): Table {
  if (isCompound(sig)) return COMPOUND[sub];
  if (sub === 6) return SEXTUPLET;
  if (sub === 12) return TWELVE;
  return SIMPLE[sub];
}

/**
 * Split one beat into notes and rests. `onsets` are steps inside the beat
 * (0..sub-1) that sound. Drums do not sustain, so a note may be written
 * shorter than the gap and padded with rests.
 */
export function beatTokens(sig: SigId, sub: Sub, onsets: number[]): Token[] {
  const table = tableFor(sig, sub);
  const tuplet = tupletOf(sig, sub);
  const sorted = [...new Set(onsets)].filter((s) => s >= 0 && s < sub).sort((a, b) => a - b);
  const tokens: Token[] = [];

  if (!sorted.length) {
    if (tuplet) return [{ start: 0, len: sub, rest: true, duration: 'q', dots: 0 }];
    const whole = table[0];
    return [{ start: 0, len: sub, rest: true, duration: whole.duration, dots: whole.dots }];
  }
  if (tuplet && sorted.length === 1 && sorted[0] === 0) {
    return [{ start: 0, len: sub, rest: false, duration: 'q', dots: 0 }];
  }

  const restFill = (start: number, len: number) => {
    let pos = start;
    let left = len;
    while (left > 0) {
      // Rests prefer plain values, except a whole compound beat.
      const pick =
        table.find((v) => v.len <= left && (v.dots === 0 || (v.len === sub && pos === 0))) ??
        table[table.length - 1];
      tokens.push({ start: pos, len: pick.len, rest: true, duration: pick.duration, dots: pick.dots });
      pos += pick.len;
      left -= pick.len;
    }
  };

  if (sorted[0] > 0) restFill(0, sorted[0]);
  sorted.forEach((start, i) => {
    const end = i + 1 < sorted.length ? sorted[i + 1] : sub;
    const gap = end - start;
    const pick = table.find((v) => v.len <= gap) ?? table[table.length - 1];
    tokens.push({ start, len: pick.len, rest: false, duration: pick.duration, dots: pick.dots });
    if (gap > pick.len) restFill(start + pick.len, gap - pick.len);
  });
  return tokens;
}

/**
 * The coarsest grid that holds a beat's onsets. A beat on a fine grid that only
 * has eighths is then written as eighths, and triplet and sixteenth beats can
 * sit side by side in one bar.
 */
export function reduceBeat(sig: SigId, sub: Sub, onsets: number[]): { sub: Sub; factor: number; onsets: number[] } {
  const candidates: Sub[] = isCompound(sig) ? [1, 3, 6] : [1, 2, 4, 8, 3, 6, 12];
  for (const d of candidates) {
    if (d > sub || sub % d !== 0) continue;
    const factor = sub / d;
    if (onsets.every((o) => o % factor === 0)) return { sub: d, factor, onsets: onsets.map((o) => o / factor) };
  }
  return { sub, factor: 1, onsets };
}

/** Rest values that fill an empty bar in one symbol, when one exists. */
export function barRest(sig: SigId): { duration: string; dots: number } | null {
  switch (sig) {
    case '4/4':
      return { duration: 'w', dots: 0 };
    case '2/4':
      return { duration: 'h', dots: 0 };
    case '3/4':
    case '6/8':
      return { duration: 'h', dots: 1 };
    case '12/8':
      return { duration: 'w', dots: 1 };
    default:
      return null;
  }
}

export const beatsIn = beatsPerBar;
