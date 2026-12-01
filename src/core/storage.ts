import type { ClickSound } from './audio';

export type Lang = 'en' | 'pt';
export type Mode = 'auto' | 'light' | 'dark';
export type Style = 'pixel' | 'sketch' | 'studio';
export const STYLES: Style[] = ['pixel', 'sketch', 'studio'];

export type Settings = {
  latencyMs: number;
  master: number;
  kit: number;
  click: number;
  clickSound: ClickSound;
  style: Style;
  mode: Mode;
  tapSounds: boolean;
};

export type ProgressItem = { stars: 0 | 1 | 2 | 3; score: number; bpm: number; at: number };
export type SavedSheet = { id: string; title: string; code: string; savedAt: number };

const KEYS = {
  lang: 'drums.lang',
  settings: 'drums2.settings',
  progress: 'drums2.progress',
  library: 'drums2.library',
  log: 'drums2.log',
};

export const DEFAULT_SETTINGS: Settings = {
  latencyMs: 0,
  master: 0.9,
  kit: 1,
  click: 0.8,
  clickSound: 'click',
  style: 'pixel',
  mode: 'auto',
  tapSounds: true,
};

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

// ---- language ----

export function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(KEYS.lang);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {
    // storage disabled
  }
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(KEYS.lang, lang);
  } catch {
    // ignore
  }
}

// ---- settings ----

export function normalizeSettings(raw: unknown): Settings {
  const r = isObj(raw) ? raw : {};
  return {
    latencyMs: Math.round(num(r.latencyMs, -300, 300, 0)),
    master: num(r.master, 0, 1, DEFAULT_SETTINGS.master),
    kit: num(r.kit, 0, 1, DEFAULT_SETTINGS.kit),
    click: num(r.click, 0, 1, DEFAULT_SETTINGS.click),
    clickSound: ['click', 'wood', 'bell'].includes(r.clickSound as string)
      ? (r.clickSound as ClickSound)
      : DEFAULT_SETTINGS.clickSound,
    style: STYLES.includes(r.style as Style) ? (r.style as Style) : 'pixel',
    // v1 of the settings stored the mode as theme: day or night.
    mode: ['auto', 'light', 'dark'].includes(r.mode as string)
      ? (r.mode as Mode)
      : r.theme === 'day'
        ? 'light'
        : r.theme === 'night'
          ? 'dark'
          : 'auto',
    tapSounds: r.tapSounds !== false,
  };
}

export const loadSettings = () => normalizeSettings(read(KEYS.settings));
export const saveSettings = (s: Settings) => write(KEYS.settings, s);

// ---- progress ----

export function normalizeProgress(raw: unknown): Record<string, ProgressItem> {
  const items = isObj(raw) && isObj(raw.items) ? raw.items : {};
  const out: Record<string, ProgressItem> = {};
  for (const [key, v] of Object.entries(items)) {
    if (!isObj(v) || key.length > 200) continue;
    out[key] = {
      stars: Math.round(num(v.stars, 0, 3, 0)) as ProgressItem['stars'],
      score: Math.round(num(v.score, 0, 100, 0)),
      bpm: Math.round(num(v.bpm, 0, 400, 0)),
      at: num(v.at, 0, 1e13, 0),
    };
  }
  return out;
}

let progressCache: Record<string, ProgressItem> | null = null;

export function loadProgress() {
  if (!progressCache) progressCache = normalizeProgress(read(KEYS.progress));
  return progressCache;
}

/** Record a result, keeping the best stars and score. Returns true when it is a new best. */
export function recordResult(key: string, stars: ProgressItem['stars'], score: number, bpm: number) {
  const all = loadProgress();
  const old = all[key];
  const better = !old || stars > old.stars || (stars === old.stars && score > old.score);
  all[key] = {
    stars: Math.max(stars, old?.stars ?? 0) as ProgressItem['stars'],
    score: Math.max(score, old?.score ?? 0),
    bpm: Math.max(bpm, old?.bpm ?? 0),
    at: Date.now(),
  };
  write(KEYS.progress, { version: 1, items: all });
  return better;
}

export function starsOf(key: string) {
  return loadProgress()[key]?.stars ?? 0;
}

// ---- library ----

export function normalizeLibrary(raw: unknown): SavedSheet[] {
  const items = isObj(raw) && Array.isArray(raw.items) ? raw.items : [];
  return items
    .filter(isObj)
    .filter((v) => typeof v.code === 'string' && /^[az][A-Za-z0-9_-]{1,4000}$/.test(v.code))
    .slice(0, 500)
    .map((v) => ({
      id: typeof v.id === 'string' && v.id.length < 60 ? v.id : crypto.randomUUID(),
      title: String(v.title ?? '').slice(0, 120),
      code: v.code as string,
      savedAt: num(v.savedAt, 0, 1e13, Date.now()),
    }));
}

export const loadLibrary = () => normalizeLibrary(read(KEYS.library));

export function saveToLibrary(title: string, code: string, id?: string): SavedSheet[] {
  const items = loadLibrary();
  // Saving the same exercise twice updates it instead of adding a copy.
  const same = items.find((i) => i.code === code);
  const entry: SavedSheet = { id: id ?? same?.id ?? crypto.randomUUID(), title: title.slice(0, 120), code, savedAt: Date.now() };
  const next = [entry, ...items.filter((i) => i.id !== entry.id)];
  write(KEYS.library, { version: 1, items: next });
  return next;
}

export function removeFromLibrary(id: string): SavedSheet[] {
  const next = loadLibrary().filter((i) => i.id !== id);
  write(KEYS.library, { version: 1, items: next });
  return next;
}

// ---- practice log ----

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function normalizeLog(raw: unknown): Record<string, number> {
  const days = isObj(raw) && isObj(raw.days) ? raw.days : {};
  const out: Record<string, number> = {};
  for (const [day, secs] of Object.entries(days)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) out[day] = Math.round(num(secs, 0, 86400, 0));
  }
  return out;
}

export const loadLog = () => normalizeLog(read(KEYS.log));

export function logPractice(seconds: number) {
  if (seconds <= 0) return;
  const days = loadLog();
  const key = today();
  days[key] = Math.min(86400, (days[key] ?? 0) + Math.round(seconds));
  write(KEYS.log, { version: 1, days });
}

/** Consecutive days with practice, ending today or yesterday. */
export function streak(days = loadLog()): number {
  let count = 0;
  const d = new Date();
  const key = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  if (!days[key(d)]) d.setDate(d.getDate() - 1);
  while (days[key(d)]) {
    count += 1;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

// ---- backup ----

export function exportBackup(): string {
  return JSON.stringify(
    {
      app: 'drums',
      version: 1,
      settings: loadSettings(),
      progress: loadProgress(),
      library: loadLibrary(),
      log: loadLog(),
    },
    null,
    2,
  );
}

export function importBackup(text: string): boolean {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return false;
  }
  if (!isObj(data) || data.app !== 'drums' || data.version !== 1) return false;
  const progress = normalizeProgress({ items: data.progress });
  const merged = { ...progress, ...loadProgress() };
  for (const [k, v] of Object.entries(progress)) {
    if (!merged[k] || v.stars > merged[k].stars) merged[k] = v;
  }
  progressCache = merged;
  write(KEYS.progress, { version: 1, items: merged });
  const lib = normalizeLibrary({ items: data.library });
  const existing = loadLibrary();
  write(KEYS.library, {
    version: 1,
    items: [...existing, ...lib.filter((i) => !existing.some((e) => e.id === i.id))],
  });
  const log = normalizeLog({ days: data.log });
  const mine = loadLog();
  for (const [d, s] of Object.entries(log)) mine[d] = Math.max(mine[d] ?? 0, s);
  write(KEYS.log, { version: 1, days: mine });
  saveSettings(normalizeSettings(data.settings));
  return true;
}

export function resetProgress() {
  progressCache = {};
  write(KEYS.progress, { version: 1, items: {} });
}
