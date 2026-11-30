import type { Lane } from './pattern';

export type Judgement = 'perfect' | 'good' | 'ok' | 'miss';

export type Target = {
  id: number;
  step: number;
  pass: number;
  lane: Lane;
  time: number; // context time when the stroke is due
  judgement?: Judgement;
  offset?: number; // seconds, positive is late
};

export type Tap = { time: number; lane: Lane };

export type TapResult =
  | { kind: 'hit'; target: Target }
  | { kind: 'extra'; time: number; lane: Lane };

export const PERFECT = 0.035;
export const GOOD = 0.07;

/** Matching window in seconds for a given shortest step length. */
export function windowFor(stepDur: number) {
  return Math.min(0.15, Math.max(0.05, stepDur * 0.5));
}

export function lanesMatch(target: Lane, tap: Lane) {
  return target === tap || target === 'any' || tap === 'any';
}

export function judge(offset: number, window: number): Judgement {
  const a = Math.abs(offset);
  if (a <= PERFECT) return 'perfect';
  if (a <= Math.min(GOOD, window)) return 'good';
  if (a <= window) return 'ok';
  return 'miss';
}

export class Grader {
  targets: Target[] = [];
  extras: Tap[] = [];
  private nextId = 0;

  constructor(public window: number) {}

  add(target: Omit<Target, 'id'>) {
    const t = { ...target, id: this.nextId++ };
    this.targets.push(t);
    return t;
  }

  tap(tap: Tap): TapResult {
    let best: Target | null = null;
    let bestDist = Infinity;
    for (const t of this.targets) {
      if (t.judgement || !lanesMatch(t.lane, tap.lane)) continue;
      const d = Math.abs(tap.time - t.time);
      if (d <= this.window && d < bestDist) {
        best = t;
        bestDist = d;
      }
    }
    if (!best) {
      this.extras.push(tap);
      return { kind: 'extra', time: tap.time, lane: tap.lane };
    }
    best.offset = tap.time - best.time;
    best.judgement = judge(best.offset, this.window);
    return { kind: 'hit', target: best };
  }

  /** Mark every target whose window has closed as missed. Returns the newly missed. */
  sweep(now: number): Target[] {
    const missed: Target[] = [];
    for (const t of this.targets) {
      if (!t.judgement && now > t.time + this.window) {
        t.judgement = 'miss';
        missed.push(t);
      }
    }
    return missed;
  }

  result(bpm: number, goal: number): Result {
    return summarize(this.targets, this.extras.length, bpm, goal);
  }
}

export type Result = {
  total: number;
  perfect: number;
  good: number;
  ok: number;
  miss: number;
  extra: number;
  score: number; // 0..100
  stars: 0 | 1 | 2 | 3;
  meanMs: number; // positive: late
  spreadMs: number;
  bpm: number;
  tip: 'rushing' | 'dragging' | 'uneven' | 'extras' | 'misses' | 'slow' | 'great' | 'good';
};

export function starsFor(score: number, bpm: number, goal: number): 0 | 1 | 2 | 3 {
  let stars: 0 | 1 | 2 | 3 = score >= 92 ? 3 : score >= 80 ? 2 : score >= 60 ? 1 : 0;
  if (bpm < goal && stars > 2) stars = 2;
  return stars;
}

export function summarize(targets: Target[], extra: number, bpm: number, goal: number): Result {
  const count = (j: Judgement) => targets.filter((t) => t.judgement === j).length;
  const perfect = count('perfect');
  const good = count('good');
  const ok = count('ok');
  const total = targets.length;
  const miss = total - perfect - good - ok;
  const points = perfect + good * 0.75 + ok * 0.4;
  const raw = total ? (points - extra * 0.5) / total : 0;
  const score = Math.round(Math.max(0, Math.min(1, raw)) * 100);
  const offsets = targets.filter((t) => t.offset !== undefined && t.judgement !== 'miss').map((t) => t.offset! * 1000);
  const meanMs = offsets.length ? offsets.reduce((a, b) => a + b, 0) / offsets.length : 0;
  const spreadMs = offsets.length
    ? Math.sqrt(offsets.reduce((a, b) => a + (b - meanMs) ** 2, 0) / offsets.length)
    : 0;
  const stars = starsFor(score, bpm, goal);
  let tip: Result['tip'] = 'good';
  if (score >= 92) tip = bpm < goal ? 'slow' : 'great';
  else if (miss > total * 0.25) tip = 'misses';
  else if (extra > total * 0.2) tip = 'extras';
  else if (meanMs < -18) tip = 'rushing';
  else if (meanMs > 18) tip = 'dragging';
  else if (spreadMs > 30) tip = 'uneven';
  return {
    total,
    perfect,
    good,
    ok,
    miss,
    extra,
    score,
    stars,
    meanMs: Math.round(meanMs),
    spreadMs: Math.round(spreadMs),
    bpm,
    tip,
  };
}
