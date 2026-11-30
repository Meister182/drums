import type { Pattern, Sub, Hit, SigId } from './pattern';

export type Level = 1 | 2 | 3 | 4 | 5 | 6;

type Cells = { sub: Sub; cells: [string, number][] };

// Beat cells with weights. `x` sounds, `.` rests.
const LEVELS: Record<Level, Cells> = {
  1: { sub: 1, cells: [['x', 5], ['.', 2]] },
  2: { sub: 2, cells: [['x.', 4], ['xx', 4], ['..', 1], ['.x', 2]] },
  3: {
    sub: 4,
    cells: [
      ['x...', 2],
      ['x.x.', 3],
      ['xxxx', 2],
      ['x.xx', 3],
      ['xxx.', 3],
      ['..x.', 1],
    ],
  },
  4: {
    sub: 4,
    cells: [
      ['x.xx', 2],
      ['xxx.', 2],
      ['xx.x', 2],
      ['x..x', 2],
      ['.xxx', 1],
      ['.x.x', 1],
      ['..xx', 1],
      ['x.x.', 1],
    ],
  },
  5: { sub: 3, cells: [['xxx', 3], ['x.x', 3], ['x..', 2], ['xx.', 1], ['.xx', 1]] },
  6: { sub: 3, cells: [['xxx', 2], ['x.x', 2], ['.x.', 1], ['..x', 1], ['x.x', 2], ['xx.', 1], ['.xx', 1]] },
};

function pick(cells: [string, number][], rnd: () => number) {
  const total = cells.reduce((a, [, w]) => a + w, 0);
  let r = rnd() * total;
  for (const [c, w] of cells) {
    r -= w;
    if (r <= 0) return c;
  }
  return cells[0][0];
}

/** A random one-voice reading rhythm. Beat one of each bar always sounds. */
export function randomRhythm(level: Level, bars = 2, rnd = Math.random): Pattern {
  const spec = LEVELS[level];
  const sig: SigId = level === 6 ? '6/8' : '4/4';
  const sub: Sub = level === 6 ? 3 : spec.sub;
  const beats = level === 6 ? 2 : 4;
  const hits: Hit[] = [];
  for (let b = 0; b < bars; b += 1) {
    for (let beat = 0; beat < beats; beat += 1) {
      let cell = pick(spec.cells, rnd);
      if (beat === 0 && cell[0] !== 'x') cell = `x${cell.slice(1)}`;
      for (const c of cell) hits.push(c === 'x' ? 1 : 0);
    }
  }
  const bpm = [0, 70, 70, 60, 60, 60, 70][level];
  return {
    sig,
    sub,
    bars,
    bpm,
    tracks: [{ inst: 'sn', hits }],
    sticking: null,
    input: 'one',
    counts: true,
  };
}

/** A random 8th-note rock groove with a varied kick. */
export function randomGroove(rnd = Math.random): Pattern {
  const n = 8;
  const hh: Hit[] = Array(n).fill(1);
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
