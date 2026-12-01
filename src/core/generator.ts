import { beatsPerBar, type Hit, type Pattern, type SigId, type Sub } from './pattern';

/** Rhythm figures a student can choose to mix in ear training and sight-reading. */
export type Figure = 'quarter' | 'rest' | 'eighths' | 'offbeat' | 'sixteenths' | 'syncopated' | 'triplets';
export const FIGURES: Figure[] = ['quarter', 'rest', 'eighths', 'offbeat', 'sixteenths', 'syncopated', 'triplets'];

export type Meter = '2/4' | '3/4' | '4/4' | '6/8';
export const METERS: Meter[] = ['2/4', '3/4', '4/4', '6/8'];

export type Similarity = 'easy' | 'medium' | 'hard';

export type RhythmConfig = {
  meter: Meter;
  figures: Figure[];
  bars: number;
  bpm: number;
};

export type EarConfig = RhythmConfig & {
  choices: number;
  similarity: Similarity;
  click: boolean;
};

// Onsets inside one beat. Simple metres use a 12-step beat so triplets and
// sixteenths can mix; compound metres use a 6-step dotted-quarter beat.
const SIMPLE_CELLS: Record<Figure, number[][]> = {
  quarter: [[0]],
  rest: [[]],
  eighths: [[0, 6]],
  offbeat: [[6]],
  sixteenths: [
    [0, 3, 6, 9],
    [0, 6, 9],
    [0, 3, 6],
  ],
  syncopated: [
    [0, 9],
    [0, 3, 9],
    [3, 6, 9],
    [6, 9],
    [0, 3],
    [3, 9],
  ],
  triplets: [
    [0, 4, 8],
    [0, 8],
    [0, 4],
    [4, 8],
  ],
};

const COMPOUND_CELLS: Record<Figure, number[][]> = {
  quarter: [[0], [0, 4], [0, 2]],
  rest: [[]],
  eighths: [[0, 2, 4]],
  offbeat: [[2, 4], [4], [2]],
  sixteenths: [
    [0, 1, 2, 4],
    [0, 2, 3, 4],
    [0, 1, 2, 3, 4, 5],
  ],
  syncopated: [
    [0, 3],
    [1, 2, 4],
    [0, 1, 4],
    [0, 3, 4],
  ],
  // Triplets are the natural feel of 6/8; offer the shuffle-like long-short instead.
  triplets: [[0, 4], [0, 2, 4]],
};

export type Preset = { figures: Figure[]; bars: number; choices: number; similarity: Similarity; click: boolean };

/** Ear-training levels, easiest first. Each adds figures or makes the choices closer. */
export const EAR_LEVELS: Preset[] = [
  { figures: ['quarter', 'rest'], bars: 1, choices: 3, similarity: 'easy', click: true },
  { figures: ['quarter', 'rest', 'eighths'], bars: 1, choices: 3, similarity: 'medium', click: true },
  { figures: ['quarter', 'rest', 'eighths', 'offbeat'], bars: 1, choices: 4, similarity: 'medium', click: true },
  { figures: ['quarter', 'eighths', 'sixteenths'], bars: 1, choices: 4, similarity: 'medium', click: true },
  { figures: ['quarter', 'eighths', 'offbeat', 'sixteenths', 'syncopated'], bars: 2, choices: 4, similarity: 'hard', click: true },
  { figures: ['quarter', 'rest', 'eighths', 'triplets'], bars: 1, choices: 4, similarity: 'medium', click: true },
  { figures: ['quarter', 'eighths', 'sixteenths', 'syncopated', 'triplets'], bars: 2, choices: 4, similarity: 'hard', click: true },
  { figures: ['quarter', 'rest', 'eighths', 'offbeat', 'sixteenths', 'syncopated', 'triplets'], bars: 2, choices: 5, similarity: 'hard', click: false },
];

/** Sight-reading levels reuse the same figures. */
export const READING_LEVELS: Figure[][] = EAR_LEVELS.map((l) => l.figures);

const pick = <T>(xs: T[], rnd: () => number): T => xs[Math.floor(rnd() * xs.length) % xs.length];

function cellPool(meter: Meter, figures: Figure[]) {
  const table = meter === '6/8' ? COMPOUND_CELLS : SIMPLE_CELLS;
  const pool = (figures.length ? figures : (['quarter'] as Figure[])).flatMap((f) => table[f]);
  const seen = new Set<string>();
  return pool.filter((c) => {
    const k = c.join();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const GRID = (meter: Meter) => (meter === '6/8' ? 6 : 12);

/** Beat cells, one per beat, for a whole rhythm. */
export function randomCells(cfg: RhythmConfig, rnd = Math.random): number[][] {
  const pool = cellPool(cfg.meter, cfg.figures);
  const sounding = pool.filter((c) => c.length);
  const beats = beatsPerBar(cfg.meter as SigId) * cfg.bars;
  const cells: number[][] = [];
  for (let b = 0; b < beats; b += 1) {
    // The first beat always sounds, so the rhythm has a clear start.
    cells.push(b === 0 && sounding.length ? pick(sounding, rnd) : pick(pool, rnd));
  }
  if (!cells.some((c) => c.length) && sounding.length) cells[0] = pick(sounding, rnd);
  return cells;
}

/** The coarsest grid that still holds every onset, so the notation stays simple. */
export function subFor(cells: number[][], meter: Meter): Sub {
  const grid = GRID(meter);
  const options: Sub[] = meter === '6/8' ? [1, 3, 6] : [1, 2, 4, 3, 6, 12];
  const all = cells.flat();
  return options.find((s) => all.every((o) => (o * s) % grid === 0)) ?? (grid as Sub);
}

export function cellsToPattern(cells: number[][], cfg: RhythmConfig, forced?: Sub): Pattern {
  const sub = forced ?? subFor(cells, cfg.meter);
  const factor = GRID(cfg.meter) / sub;
  const hits: Hit[] = [];
  for (const cell of cells) {
    const beat: Hit[] = Array(sub).fill(0);
    for (const o of cell) beat[o / factor] = 1;
    hits.push(...beat);
  }
  return {
    sig: cfg.meter as SigId,
    sub,
    bars: cfg.bars,
    bpm: cfg.bpm,
    tracks: [{ inst: 'sn', hits }],
    sticking: null,
    input: 'one',
    counts: true,
  };
}

export function randomRhythmFrom(cfg: RhythmConfig, rnd = Math.random): Pattern {
  return cellsToPattern(randomCells(cfg, rnd), cfg);
}

const key = (cells: number[][]) => cells.map((c) => c.join('.')).join('|');

/**
 * One rhythm and its wrong answers. Easy answers are unrelated rhythms,
 * medium ones change two beats, hard ones change a single beat.
 */
export function earRound(cfg: EarConfig, rnd = Math.random): { answer: Pattern; options: Pattern[] } {
  const pool = cellPool(cfg.meter, cfg.figures);
  const answer = randomCells(cfg, rnd);
  const seen = new Set([key(answer)]);
  const wrong: number[][][] = [];
  const changes = cfg.similarity === 'hard' ? 1 : 2;
  for (let guard = 0; wrong.length < cfg.choices - 1 && guard < 300; guard += 1) {
    let cand: number[][];
    if (cfg.similarity === 'easy' || guard > 200) {
      cand = randomCells(cfg, rnd);
    } else {
      cand = answer.map((c) => c.slice());
      for (let k = 0; k < changes; k += 1) {
        const i = Math.floor(rnd() * cand.length);
        const others = pool.filter((c) => c.join() !== cand[i].join());
        if (others.length) cand[i] = pick(others, rnd);
      }
      if (!cand.some((c) => c.length)) continue;
    }
    const k = key(cand);
    if (seen.has(k)) continue;
    seen.add(k);
    wrong.push(cand);
  }
  // Every option shares one grid, so their sheets line up.
  const all = [answer, ...wrong];
  const grid = subFor(all.flat(), cfg.meter);
  const options = all.map((c) => cellsToPattern(c, cfg, grid));
  return { answer: options[0], options: shuffle(options, rnd) };
}

export function shuffle<T>(xs: T[], rnd = Math.random): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * A copy of a pattern with one beat of one track rewritten, for lesson quizzes:
 * the wrong answers then differ from the right one in a single spot.
 */
export function mutatePattern(p: Pattern, rnd = Math.random): Pattern {
  const tracks = p.tracks.filter((t) => t.hits.some(Boolean));
  const track = pick(tracks.length ? tracks : p.tracks, rnd);
  const beats = beatsPerBar(p.sig) * p.bars;
  const beat = Math.floor(rnd() * beats);
  const start = beat * p.sub;
  const before = track.hits.slice(start, start + p.sub).join();
  let next: Hit[] = [];
  for (let guard = 0; guard < 50; guard += 1) {
    next = Array.from({ length: p.sub }, (_, i) => {
      // Keep accents and ghosts out: they change the sound less than rhythm does.
      const on = i === 0 ? rnd() < 0.6 : rnd() < 0.45;
      return (on ? 1 : 0) as Hit;
    });
    if (next.join() !== before) break;
  }
  return {
    ...p,
    tracks: p.tracks.map((t) =>
      t === track ? { ...t, hits: t.hits.map((h, i) => (i >= start && i < start + p.sub ? next[i - start] : h)) } : t,
    ),
    sticking: null,
  };
}

/** A random 8th-note rock groove with a varied kick. */
export function randomGroove(rnd = Math.random): Pattern {
  const hh: Hit[] = Array(8).fill(1);
  const sn: Hit[] = [0, 0, 1, 0, 0, 0, 1, 0];
  const bd: Hit[] = [1, 0, 0, 0, 0, 0, 0, 0];
  for (const i of [1, 3, 4, 5, 7]) if (rnd() < 0.35) bd[i] = 1;
  return {
    sig: '4/4',
    sub: 2,
    bars: 1,
    bpm: 80,
    tracks: [
      { inst: 'hh', hits: hh },
      { inst: 'sn', hits: sn },
      { inst: 'bd', hits: bd },
    ],
    sticking: null,
    input: 'kit',
    counts: true,
  };
}

export const sameHits = (a: Pattern, b: Pattern) =>
  a.sub === b.sub &&
  a.sig === b.sig &&
  a.tracks.length === b.tracks.length &&
  a.tracks.every((t, i) => t.inst === b.tracks[i].inst && t.hits.join() === b.tracks[i].hits.join());
