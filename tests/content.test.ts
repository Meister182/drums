import { describe, expect, it } from 'vitest';
import { WORLDS } from '../src/content';
import type { L10n, PatternSpec } from '../src/content/types';
import { parseSpec } from '../src/core/pattern';

const clean = (s: string) => s.replace(/[\s|]/g, '');

const lessons = WORLDS.flatMap((w) => w.lessons);

const patterns: { name: string; spec: PatternSpec }[] = lessons.flatMap((l) => [
  ...l.exercises.map((e) => ({ name: `${l.id}/${e.id}`, spec: e as PatternSpec })),
  ...l.body.flatMap((b, i) => ('demo' in b ? [{ name: `${l.id}/demo-${i}`, spec: b.demo }] : [])),
]);

function texts(value: unknown, path: string, out: { path: string; text: L10n }[] = []) {
  if (Array.isArray(value)) value.forEach((v, i) => texts(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if ('en' in obj && 'pt' in obj) out.push({ path, text: obj as L10n });
    else for (const [k, v] of Object.entries(obj)) texts(v, `${path}.${k}`, out);
  }
  return out;
}

describe('content', () => {
  it('parses every exercise and demo', () => {
    for (const { name, spec } of patterns) {
      expect(() => parseSpec(spec), name).not.toThrow();
    }
  });

  it('has globally unique lesson ids', () => {
    const ids = lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has unique exercise ids per lesson', () => {
    for (const l of lessons) {
      const ids = l.exercises.map((e) => e.id);
      expect(new Set(ids).size, l.id).toBe(ids.length);
    }
  });

  it('has non-empty en and pt for every text', () => {
    const all = texts(WORLDS, 'WORLDS');
    expect(all.length).toBeGreaterThan(0);
    for (const { path, text } of all) {
      expect(text.en.trim(), `${path}.en`).not.toBe('');
      expect(text.pt.trim(), `${path}.pt`).not.toBe('');
    }
  });

  it('keeps bpm and goal within 30..260', () => {
    for (const { name, spec } of patterns) {
      expect(spec.bpm, name).toBeGreaterThanOrEqual(30);
      expect(spec.bpm, name).toBeLessThanOrEqual(260);
    }
    for (const l of lessons) {
      for (const e of l.exercises) {
        if (e.goal === undefined) continue;
        expect(e.goal, `${l.id}/${e.id}`).toBeGreaterThanOrEqual(e.bpm);
        expect(e.goal, `${l.id}/${e.id}`).toBeLessThanOrEqual(260);
      }
    }
  });

  it('has at least one hit in every pattern', () => {
    for (const { name, spec } of patterns) {
      const p = parseSpec(spec);
      expect(p.tracks.some((t) => t.hits.some(Boolean)), name).toBe(true);
    }
  });

  it('gives every hit a hand when sticking is set', () => {
    for (const { name, spec } of patterns) {
      if (spec.stick === undefined) continue;
      const stick = clean(spec.stick);
      const tracks = Object.values(spec.tracks).map((t) => clean(t as string));
      for (let i = 0; i < stick.length; i += 1) {
        const hit = tracks.some((t) => t[i] !== '.' && t[i] !== '-');
        if (hit) expect(stick[i], `${name} step ${i}`).toMatch(/[RL]/);
      }
    }
  });
});
