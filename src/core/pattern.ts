export type SigId = '2/4' | '3/4' | '4/4' | '5/4' | '6/8' | '9/8' | '12/8';
export type Sub = 1 | 2 | 3 | 4 | 6 | 8 | 12;
export type Inst = 'cr' | 'rd' | 'hho' | 'hh' | 't1' | 'sn' | 't2' | 'ft' | 'bd' | 'hf';
/** 0 rest, 1 hit, 2 accent, 3 ghost note. */
export type Hit = 0 | 1 | 2 | 3;
/** 0 none, 1 right, 2 left. */
export type Hand = 0 | 1 | 2;
export type InputMode = 'one' | 'hands' | 'kit';
export type Lane = 'any' | 'R' | 'L' | 'cym' | 'sn' | 'tom' | 'bd' | 'hf';

export type Track = { inst: Inst; hits: Hit[] };

export type Pattern = {
  sig: SigId;
  sub: Sub;
  bars: number;
  bpm: number;
  tracks: Track[];
  sticking: Hand[] | null;
  input: InputMode;
  counts: boolean;
};

export const SIGS: SigId[] = ['2/4', '3/4', '4/4', '5/4', '6/8', '9/8', '12/8'];
// Order matters: share codes store the index, so only ever append.
export const SUBS: Sub[] = [1, 2, 3, 4, 6, 8, 12];
export const COMPOUND_SUBS: Sub[] = [1, 3, 6];
// Order matters: share codes store the index, so only ever append.
export const INSTS: Inst[] = ['cr', 'rd', 'hho', 'hh', 't1', 'sn', 't2', 'ft', 'bd', 'hf'];
export const MIN_BPM = 30;
export const MAX_BPM = 260;
export const MAX_BARS = 16;

export type InstInfo = {
  id: Inst;
  key: string; // VexFlow key on the percussion staff
  cross: boolean; // x notehead
  open?: boolean; // small circle above the note
  foot: boolean; // stems down, in the foot voice
  lane: Lane;
  sample: string;
  rate?: number;
};

export const INST_INFO: Record<Inst, InstInfo> = {
  cr: { id: 'cr', key: 'a/5', cross: true, foot: false, lane: 'cym', sample: 'crash' },
  rd: { id: 'rd', key: 'f/5', cross: true, foot: false, lane: 'cym', sample: 'ride' },
  hho: { id: 'hho', key: 'g/5', cross: true, open: true, foot: false, lane: 'cym', sample: 'hihatOpen' },
  hh: { id: 'hh', key: 'g/5', cross: true, foot: false, lane: 'cym', sample: 'hihat' },
  t1: { id: 't1', key: 'e/5', cross: false, foot: false, lane: 'tom', sample: 'tomHigh' },
  sn: { id: 'sn', key: 'c/5', cross: false, foot: false, lane: 'sn', sample: 'snare' },
  t2: { id: 't2', key: 'd/5', cross: false, foot: false, lane: 'tom', sample: 'tomMid' },
  ft: { id: 'ft', key: 'a/4', cross: false, foot: false, lane: 'tom', sample: 'tomFloor' },
  bd: { id: 'bd', key: 'f/4', cross: false, foot: true, lane: 'bd', sample: 'kick' },
  hf: { id: 'hf', key: 'd/4', cross: true, foot: true, lane: 'hf', sample: 'hihatFoot' },
};

export const isCompound = (sig: SigId) => {
  const [num, den] = sig.split('/').map(Number);
  return den === 8 && num % 3 === 0;
};

export const sigParts = (sig: SigId) => {
  const [num, den] = sig.split('/').map(Number);
  return { num, den };
};

/** Beats the metronome counts in one bar: quarters in x/4, dotted quarters in x/8. */
export const beatsPerBar = (sig: SigId) => {
  const { num } = sigParts(sig);
  return isCompound(sig) ? num / 3 : num;
};

/** Length of one beat in quarter notes. */
export const beatQuarters = (sig: SigId) => (isCompound(sig) ? 1.5 : 1);

export const subsFor = (sig: SigId): Sub[] => (isCompound(sig) ? COMPOUND_SUBS : SUBS);

export const stepsPerBar = (p: Pick<Pattern, 'sig' | 'sub'>) => beatsPerBar(p.sig) * p.sub;
export const totalSteps = (p: Pick<Pattern, 'sig' | 'sub' | 'bars'>) => stepsPerBar(p) * p.bars;
export const beatSeconds = (bpm: number) => 60 / bpm;
export const stepSeconds = (p: Pick<Pattern, 'sub'>, bpm: number) => beatSeconds(bpm) / p.sub;

export function hitAt(p: Pattern, step: number): boolean {
  return p.tracks.some((t) => t.hits[step]);
}

export type Expected = { step: number; lane: Lane; time: number };

/** Shortest gap between two strokes, in steps, wrapping round the loop. */
export function minGapSteps(p: Pattern): number {
  const n = totalSteps(p);
  const on: number[] = [];
  for (let i = 0; i < n; i += 1) if (hitAt(p, i)) on.push(i);
  if (on.length < 2) return p.sub;
  let gap = n - on[on.length - 1] + on[0];
  for (let i = 1; i < on.length; i += 1) gap = Math.min(gap, on[i] - on[i - 1]);
  return gap;
}

/** The strokes a student is expected to play, with times in seconds from the pattern start. */
export function expectedHits(p: Pattern, bpm = p.bpm): Expected[] {
  const out: Expected[] = [];
  const dt = stepSeconds(p, bpm);
  const n = totalSteps(p);
  for (let step = 0; step < n; step += 1) {
    const time = step * dt;
    if (p.input === 'kit') {
      const lanes = new Set<Lane>();
      for (const t of p.tracks) if (t.hits[step]) lanes.add(INST_INFO[t.inst].lane);
      for (const lane of lanes) out.push({ step, lane, time });
      continue;
    }
    if (!hitAt(p, step)) continue;
    if (p.input === 'hands' && p.sticking) {
      const hand = p.sticking[step];
      out.push({ step, lane: hand === 1 ? 'R' : hand === 2 ? 'L' : 'any', time });
    } else {
      out.push({ step, lane: 'any', time });
    }
  }
  return out;
}

/** The lanes a pattern needs, in display order. */
export function lanesFor(p: Pattern): Lane[] {
  if (p.input === 'one') return ['any'];
  if (p.input === 'hands') return p.sticking ? ['L', 'R'] : ['any'];
  const used = new Set(p.tracks.filter((t) => t.hits.some(Boolean)).map((t) => INST_INFO[t.inst].lane));
  return (['cym', 'tom', 'sn', 'bd', 'hf'] as Lane[]).filter((l) => used.has(l));
}

const clean = (s: string) => s.replace(/[\s|]/g, '');

const HIT_CHARS: Record<string, Hit> = { '.': 0, '-': 0, x: 1, X: 2, g: 3 };
const HAND_CHARS: Record<string, Hand> = { '.': 0, '-': 0, R: 1, L: 2 };

export type SpecLike = {
  sig?: SigId;
  sub: Sub;
  bpm: number;
  input?: InputMode;
  counts?: boolean;
  tracks: Partial<Record<Inst, string>>;
  stick?: string;
};

/** Turn the text form used by lessons into a pattern. Throws on malformed input. */
export function parseSpec(spec: SpecLike): Pattern {
  const sig = spec.sig ?? '4/4';
  if (!SIGS.includes(sig)) throw new Error(`Unknown signature ${sig}`);
  if (!subsFor(sig).includes(spec.sub)) throw new Error(`Sub ${spec.sub} not allowed in ${sig}`);
  const perBar = beatsPerBar(sig) * spec.sub;
  const entries = INSTS.filter((inst) => spec.tracks[inst] !== undefined).map(
    (inst) => [inst, clean(spec.tracks[inst] as string)] as const,
  );
  if (!entries.length) throw new Error('A pattern needs at least one track');
  const length = entries[0][1].length;
  if (length === 0 || length % perBar !== 0) {
    throw new Error(`Track length ${length} is not a whole number of ${perBar}-step bars`);
  }
  const tracks: Track[] = entries.map(([inst, text]) => {
    if (text.length !== length) throw new Error(`Track ${inst} has ${text.length} steps, expected ${length}`);
    return {
      inst,
      hits: [...text].map((c) => {
        if (!(c in HIT_CHARS)) throw new Error(`Bad character "${c}" in track ${inst}`);
        return HIT_CHARS[c];
      }),
    };
  });
  let sticking: Hand[] | null = null;
  if (spec.stick !== undefined) {
    const text = clean(spec.stick);
    if (text.length !== length) throw new Error(`Sticking has ${text.length} steps, expected ${length}`);
    sticking = [...text].map((c) => {
      if (!(c in HAND_CHARS)) throw new Error(`Bad sticking character "${c}"`);
      return HAND_CHARS[c];
    });
  }
  const input: InputMode = spec.input ?? (sticking ? 'hands' : tracks.length > 1 ? 'kit' : 'one');
  return {
    sig,
    sub: spec.sub,
    bars: length / perBar,
    bpm: clampBpm(spec.bpm),
    tracks,
    sticking,
    input,
    counts: spec.counts ?? false,
  };
}

export const clampBpm = (bpm: number) =>
  Math.round(Math.min(MAX_BPM, Math.max(MIN_BPM, Number.isFinite(bpm) ? bpm : 80)));

export function emptyPattern(): Pattern {
  return {
    sig: '4/4',
    sub: 2,
    bars: 1,
    bpm: 80,
    tracks: [
      { inst: 'hh', hits: Array(8).fill(0) },
      { inst: 'sn', hits: Array(8).fill(0) },
      { inst: 'bd', hits: Array(8).fill(0) },
      { inst: 'hf', hits: Array(8).fill(0) },
    ],
    sticking: null,
    input: 'kit',
    counts: true,
  };
}

/** Map a pattern onto a new metre, subdivision or bar count, keeping hits at the nearest step. */
export function reshape(p: Pattern, next: { sig?: SigId; sub?: Sub; bars?: number }): Pattern {
  const sig = next.sig ?? p.sig;
  let sub = next.sub ?? p.sub;
  if (!subsFor(sig).includes(sub)) {
    sub = isCompound(sig) ? (sub >= 4 ? 6 : 3) : sub === 3 ? 3 : 2;
  }
  const bars = Math.min(MAX_BARS, Math.max(1, next.bars ?? p.bars));
  const shape = { sig, sub, bars };
  const n = totalSteps(shape);
  // Positions in quarter notes, so metre changes keep rhythm where possible.
  const oldStepQ = beatQuarters(p.sig) / p.sub;
  const newStepQ = beatQuarters(sig) / sub;
  const oldBarQ = oldStepQ * stepsPerBar(p);
  const newBarQ = newStepQ * stepsPerBar(shape);
  const map = <T extends number>(values: T[]): T[] => {
    const out = Array(n).fill(0) as T[];
    values.forEach((v, i) => {
      if (!v) return;
      const bar = Math.floor(i / stepsPerBar(p));
      const inBarQ = (i % stepsPerBar(p)) * oldStepQ;
      if (inBarQ >= newBarQ - 1e-9 && oldBarQ !== newBarQ) return;
      const j = bar * stepsPerBar(shape) + Math.round(inBarQ / newStepQ);
      if (j < n && !out[j]) out[j] = v;
    });
    return out;
  };
  // Repeat the source when there are more bars than before.
  const extend = <T extends number>(values: T[]): T[] => {
    if (bars <= p.bars) return values;
    const per = stepsPerBar(p);
    return Array.from({ length: per * bars }, (_, i) => values[i % (per * p.bars)]) as T[];
  };
  return {
    ...p,
    sig,
    sub,
    bars,
    tracks: p.tracks.map((t) => ({ inst: t.inst, hits: map(extend(t.hits)) })),
    sticking: p.sticking ? map(extend(p.sticking)) : null,
  };
}

/** Validate and repair any pattern-shaped value, for data from links and storage. */
export function normalizePattern(raw: unknown): Pattern | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Pattern>;
  if (!SIGS.includes(r.sig as SigId)) return null;
  const sig = r.sig as SigId;
  if (!subsFor(sig).includes(r.sub as Sub)) return null;
  const sub = r.sub as Sub;
  const bars = Number(r.bars);
  if (!Number.isInteger(bars) || bars < 1 || bars > MAX_BARS) return null;
  const n = totalSteps({ sig, sub, bars });
  if (!Array.isArray(r.tracks) || !r.tracks.length || r.tracks.length > INSTS.length) return null;
  const seen = new Set<Inst>();
  const tracks: Track[] = [];
  for (const t of r.tracks) {
    if (!t || !INSTS.includes(t.inst) || seen.has(t.inst) || !Array.isArray(t.hits)) return null;
    seen.add(t.inst);
    tracks.push({
      inst: t.inst,
      hits: Array.from({ length: n }, (_, i) => {
        const v = Number(t.hits[i]);
        return (v >= 0 && v <= 3 ? Math.floor(v) : 0) as Hit;
      }),
    });
  }
  const sticking = Array.isArray(r.sticking)
    ? Array.from({ length: n }, (_, i) => {
        const v = Number(r.sticking?.[i]);
        return (v === 1 || v === 2 ? v : 0) as Hand;
      })
    : null;
  const input: InputMode = ['one', 'hands', 'kit'].includes(r.input as string) ? (r.input as InputMode) : 'one';
  return { sig, sub, bars, bpm: clampBpm(Number(r.bpm)), tracks, sticking, input, counts: !!r.counts };
}

/** Counting syllables for each step of one bar. */
export function countLabels(sig: SigId, sub: Sub): string[] {
  const beats = beatsPerBar(sig);
  const out: string[] = [];
  if (isCompound(sig)) {
    // Count the eighths: 1 2 3 4 5 6, with "&" on sixteenths.
    for (let b = 0; b < beats; b += 1) {
      for (let s = 0; s < sub; s += 1) {
        if (sub === 1) out.push(String(b * 3 + 1));
        else if (sub === 3) out.push(String(b * 3 + s + 1));
        else out.push(s % 2 === 0 ? String(b * 3 + s / 2 + 1) : '&');
      }
    }
    return out;
  }
  if (sub === 12) {
    for (let b = 0; b < beats * 12; b += 1) out.push(b % 12 === 0 ? String(b / 12 + 1) : '');
    return out;
  }
  const syllables: Record<Exclude<Sub, 12>, string[]> = {
    1: [''],
    2: ['', '&'],
    3: ['', 'tri', 'let'],
    4: ['', 'e', '&', 'a'],
    6: ['', 'la', 'li', '&', 'la', 'li'],
    8: ['', '', 'e', '', '&', '', 'a', ''],
  };
  for (let b = 0; b < beats; b += 1) {
    for (const syl of syllables[sub as Exclude<Sub, 12>]) out.push(syl === '' && out.length % sub === 0 ? String(b + 1) : syl);
  }
  return out;
}
