import { describe, expect, it } from 'vitest';
import { decodeSheet, encodeSheet, fitBytes, packSheet, unpackSheet } from '../src/core/codec';
import { Grader, judge, starsFor, summarize } from '../src/core/grading';
import { EAR_LEVELS, METERS, cellsToPattern, earRound, mutatePattern, randomRhythmFrom, sameHits } from '../src/core/generator';
import {
  countLabels,
  expectedHits,
  lanesFor,
  minGapSteps,
  normalizePattern,
  parseSpec,
  reshape,
  totalSteps,
  type Pattern,
} from '../src/core/pattern';
import { beatTokens, reduceBeat, tupletOf } from '../src/core/rhythm';
import { normalizeLibrary, normalizeProgress, normalizeSettings } from '../src/core/storage';
import { WORLDS } from '../src/content';
import { parseSpec as parse } from '../src/core/pattern';

const groove = parseSpec({
  sub: 4,
  bpm: 96,
  tracks: { hh: 'x.x. x.x. x.x. xox.'.replace('o', 'x'), sn: '.... X... ...g X...', bd: 'x... ..x. x.x. ....' },
});

describe('pattern', () => {
  it('parses text tracks into steps and infers the input', () => {
    expect(groove.bars).toBe(1);
    expect(totalSteps(groove)).toBe(16);
    expect(groove.input).toBe('kit');
    expect(groove.tracks.find((t) => t.inst === 'sn')!.hits[4]).toBe(2);
    expect(groove.tracks.find((t) => t.inst === 'sn')!.hits[11]).toBe(3);
  });

  it('rejects malformed specs', () => {
    expect(() => parseSpec({ sub: 4, bpm: 80, tracks: { sn: 'x..' } })).toThrow();
    expect(() => parseSpec({ sig: '6/8', sub: 4, bpm: 80, tracks: { sn: 'x.....' } })).toThrow();
    expect(() => parseSpec({ sub: 1, bpm: 80, tracks: { sn: 'xxxx', bd: 'xx' } })).toThrow();
    expect(() => parseSpec({ sub: 1, bpm: 80, tracks: { sn: 'xxxx' }, stick: 'RLR' })).toThrow();
  });

  it('lists expected strokes per lane', () => {
    const hands = parseSpec({ sub: 1, bpm: 60, tracks: { sn: 'xxxx' }, stick: 'RLRL' });
    expect(lanesFor(hands)).toEqual(['L', 'R']);
    expect(expectedHits(hands).map((e) => e.lane)).toEqual(['R', 'L', 'R', 'L']);
    expect(expectedHits(hands)[1].time).toBeCloseTo(1);
    const kit = expectedHits(groove);
    expect(kit.filter((e) => e.step === 0).map((e) => e.lane).sort()).toEqual(['bd', 'cym']);
  });

  it('keeps rhythm when the grid changes', () => {
    const eighths = parseSpec({ sub: 2, bpm: 80, tracks: { sn: 'x. .x x. .x' } });
    const sixteenths = reshape(eighths, { sub: 4 });
    expect(sixteenths.tracks[0].hits.join('')).toBe('1000001010000010');
    const two = reshape(eighths, { bars: 2 });
    expect(two.tracks[0].hits).toHaveLength(16);
    expect(two.tracks[0].hits.slice(8)).toEqual(eighths.tracks[0].hits);
    const compound = reshape(eighths, { sig: '6/8' });
    expect(compound.sub).toBe(3);
  });

  it('repairs or rejects untrusted data', () => {
    expect(normalizePattern(null)).toBeNull();
    expect(normalizePattern({ ...groove, sig: '7/8' })).toBeNull();
    expect(normalizePattern({ ...groove, bars: 99 })).toBeNull();
    const fixed = normalizePattern({ ...groove, bpm: 9999, tracks: [{ inst: 'sn', hits: [9, 1, 'x'] }] });
    expect(fixed?.bpm).toBe(260);
    expect(fixed?.tracks[0].hits.slice(0, 3)).toEqual([0, 1, 0]);
    expect(fixed?.tracks[0].hits).toHaveLength(16);
  });

  it('counts beats out loud', () => {
    expect(countLabels('4/4', 4).slice(0, 5)).toEqual(['1', 'e', '&', 'a', '2']);
    expect(countLabels('6/8', 3)).toEqual(['1', '2', '3', '4', '5', '6']);
    expect(countLabels('3/4', 2)).toEqual(['1', '&', '2', '&', '3', '&']);
  });
});

const QUARTERS: Record<string, number> = { q: 1, '8': 0.5, '16': 0.25, '32': 0.125, h: 2, w: 4 };
const length = (d: string, dots: number) => QUARTERS[d] * (dots ? 1.5 : 1);

describe('rhythm spelling', () => {
  it('fills every straight beat exactly', () => {
    for (const sub of [1, 2, 4, 8] as const) {
      for (let mask = 0; mask < 1 << sub; mask += 1) {
        const onsets = [...Array(sub).keys()].filter((i) => mask & (1 << i));
        const tokens = beatTokens('4/4', sub, onsets);
        expect(tokens.reduce((a, t) => a + length(t.duration, t.dots), 0)).toBeCloseTo(1);
        expect(tokens.filter((t) => !t.rest).map((t) => t.start)).toEqual(onsets);
      }
    }
  });

  it('fills every compound beat exactly', () => {
    for (const sub of [3, 6] as const) {
      for (let mask = 0; mask < 1 << sub; mask += 1) {
        const onsets = [...Array(sub).keys()].filter((i) => mask & (1 << i));
        const tokens = beatTokens('6/8', sub, onsets);
        expect(tokens.reduce((a, t) => a + length(t.duration, t.dots), 0)).toBeCloseTo(1.5);
      }
    }
  });

  it('writes triplets as tuplets that add up to one beat', () => {
    expect(tupletOf('4/4', 3)).toEqual({ num: 3, occupied: 2 });
    expect(tupletOf('6/8', 3)).toBeNull();
    for (let mask = 1; mask < 8; mask += 1) {
      const onsets = [0, 1, 2].filter((i) => mask & (1 << i));
      const tokens = beatTokens('4/4', 3, onsets);
      const plain = tokens.length === 1 && tokens[0].duration === 'q';
      const sum = tokens.reduce((a, t) => a + length(t.duration, t.dots), 0) * (plain ? 1 : 2 / 3);
      expect(sum).toBeCloseTo(1);
    }
  });
});

describe('share codes', () => {
  const sheet = { pattern: { ...groove, sticking: null }, title: 'Funky ✨ groove', info: 'Ghost notes stay soft.' };

  it('round-trips through the bit packer', () => {
    const back = unpackSheet(packSheet(sheet));
    expect(back.title).toBe(sheet.title);
    expect(back.info).toBe(sheet.info);
    expect(back.pattern).toEqual(sheet.pattern);
  });

  it('round-trips sticking and compound metres', async () => {
    const p = parseSpec({ sig: '12/8', sub: 3, bpm: 55, tracks: { sn: 'xxx xxx xxx xxx' }, stick: 'RLR LRL RLR LRL', counts: true });
    const code = await encodeSheet({ pattern: p, title: '', info: '' });
    const back = await decodeSheet(code);
    expect(back.pattern).toEqual(p);
  });

  it('stays short', async () => {
    const code = await encodeSheet(sheet);
    expect(code.length).toBeLessThan(90);
    const long = parseSpec({
      sub: 4,
      bpm: 100,
      tracks: { hh: 'x.x.'.repeat(32), sn: '....x.......x...'.repeat(8), bd: 'x.....x.x.......'.repeat(8) },
    });
    const longCode = await encodeSheet({ pattern: long, title: 'Eight bars', info: '' });
    expect(longCode.startsWith('z')).toBe(true);
    expect(longCode.length).toBeLessThan(80);
    expect((await decodeSheet(longCode)).pattern).toEqual(long);
  });

  it('rejects bad codes', async () => {
    await expect(decodeSheet('')).rejects.toThrow();
    await expect(decodeSheet('a<script>')).rejects.toThrow();
    await expect(decodeSheet('qAAAA')).rejects.toThrow();
    await expect(decodeSheet('aAA')).rejects.toThrow();
    await expect(decodeSheet(`z${'A'.repeat(5000)}`)).rejects.toThrow();
  });

  it('cuts text on character boundaries', () => {
    expect(new TextDecoder().decode(fitBytes('ééé', 5))).toBe('éé');
  });
});

describe('grading', () => {
  it('judges offsets', () => {
    expect(judge(0.01, 0.1)).toBe('perfect');
    expect(judge(-0.05, 0.1)).toBe('good');
    expect(judge(0.09, 0.1)).toBe('ok');
    expect(judge(0.2, 0.1)).toBe('miss');
  });

  it('matches taps to the nearest stroke on a compatible lane', () => {
    const g = new Grader(0.1);
    g.add({ step: 0, pass: 0, lane: 'R', time: 1 });
    g.add({ step: 1, pass: 0, lane: 'L', time: 1.25 });
    expect(g.tap({ time: 1.24, lane: 'R' }).kind).toBe('extra');
    const hit = g.tap({ time: 1.01, lane: 'R' });
    expect(hit.kind === 'hit' && hit.target.judgement).toBe('perfect');
    const any = g.tap({ time: 1.26, lane: 'any' });
    expect(any.kind === 'hit' && any.target.step).toBe(1);
    expect(g.sweep(10)).toHaveLength(0);
    const r = g.result(80, 80);
    expect(r.score).toBe(Math.round(((2 - 0.5) / 2) * 100));
  });

  it('caps stars below the goal tempo', () => {
    expect(starsFor(100, 80, 80)).toBe(3);
    expect(starsFor(100, 70, 80)).toBe(2);
    expect(starsFor(50, 80, 80)).toBe(0);
    expect(summarize([], 0, 80, 80).score).toBe(0);
  });
});

describe('storage normalizers', () => {
  it('clamps settings', () => {
    const s = normalizeSettings({ latencyMs: 9999, master: -1, clickSound: 'boom', theme: 'night' });
    expect(s.latencyMs).toBe(300);
    expect(s.master).toBe(0);
    expect(s.clickSound).toBe('click');
    expect(s.mode).toBe('dark');
    expect(s.style).toBe('pixel');
    expect(normalizeSettings({ style: 'sketch', mode: 'light' })).toMatchObject({ style: 'sketch', mode: 'light' });
    expect(normalizeSettings({ style: '<b>' }).style).toBe('pixel');
  });

  it('drops malformed library and progress entries', () => {
    expect(normalizeLibrary({ items: [{ code: 'a<b>' }, { code: 'aABC', title: 'ok' }, 5] })).toHaveLength(1);
    const p = normalizeProgress({ items: { a: { stars: 7, score: 50 }, b: 'x' } });
    expect(p.a.stars).toBe(3);
    expect(p.b).toBeUndefined();
  });
});

describe('generator', () => {
  it('makes valid rhythms for every level and metre', () => {
    for (const level of EAR_LEVELS) {
      for (const meter of METERS) {
        for (let k = 0; k < 20; k += 1) {
          const p = randomRhythmFrom({ meter, figures: level.figures, bars: 2, bpm: 80 });
          expect(normalizePattern(p)).toEqual(p);
          expect(p.tracks[0].hits.some(Boolean)).toBe(true);
        }
      }
    }
  });

  it('mixes triplets and sixteenths on one grid', () => {
    const p = cellsToPattern([[0, 4, 8], [0, 3, 6, 9], [0], []], { meter: '4/4', figures: [], bars: 1, bpm: 80 });
    expect(p.sub).toBe(12);
    expect(reduceBeat('4/4', 12, [0, 4, 8])).toMatchObject({ sub: 3, onsets: [0, 1, 2] });
    expect(reduceBeat('4/4', 12, [0, 3, 6, 9])).toMatchObject({ sub: 4, onsets: [0, 1, 2, 3] });
    expect(reduceBeat('4/4', 12, [0, 6])).toMatchObject({ sub: 2 });
    expect(reduceBeat('4/4', 12, [0])).toMatchObject({ sub: 1 });
    expect(tupletOf('4/4', 12)).toEqual({ num: 12, occupied: 8 });
  });

  it('builds distinct options, close ones on hard', () => {
    for (let k = 0; k < 50; k += 1) {
      const cfg = { meter: '4/4' as const, bpm: 80, ...EAR_LEVELS[6] };
      const { answer, options } = earRound(cfg);
      expect(options).toContain(answer);
      expect(options).toHaveLength(cfg.choices);
      const keys = new Set(options.map((o) => o.tracks[0].hits.join()));
      expect(keys.size).toBe(options.length);
      expect(new Set(options.map((o) => o.sub)).size).toBe(1);
    }
  });

  it('mutates one spot of a lesson pattern', () => {
    const p = parseSpec({ sub: 2, bpm: 80, tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .. x. ..' } });
    for (let k = 0; k < 30; k += 1) {
      const m = mutatePattern(p);
      expect(sameHits(m, p)).toBe(false);
      expect(normalizePattern(m)).not.toBeNull();
    }
  });

  it('measures the closest gap between strokes', () => {
    expect(minGapSteps(parseSpec({ sub: 4, bpm: 80, tracks: { sn: 'x... x... x... x...' } }))).toBe(4);
    expect(minGapSteps(parseSpec({ sub: 4, bpm: 80, tracks: { sn: 'x.x. x... x... ...x' } }))).toBe(1);
  });
});

describe('content', () => {
  it('every lesson exercise survives a share-code round trip', async () => {
    for (const w of WORLDS) {
      for (const l of w.lessons) {
        for (const ex of l.exercises) {
          const p = parse(ex);
          const back = await decodeSheet(await encodeSheet({ pattern: p, title: ex.title.en, info: ex.info.en }));
          expect(back.pattern).toEqual(p);
        }
      }
    }
  });
});
