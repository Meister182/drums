import { engine } from './core/audio';
import { h } from './core/dom';
import { STRINGS, type Key } from './i18n';
import { loadLang, loadSettings, saveLang, saveSettings, type Lang, type Settings } from './core/storage';
import type { L10n } from './content/types';

export const app: { lang: Lang; settings: Settings } = {
  lang: loadLang(),
  settings: loadSettings(),
};

export function t(key: Key, vars: Record<string, string | number> = {}): string {
  const text = STRINGS[app.lang][key] ?? STRINGS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));
}

/** Pick the current language from a content string. */
export const L = (text: L10n) => text[app.lang] || text.en;

export function setLang(lang: Lang) {
  app.lang = lang;
  saveLang(lang);
}

export function updateSettings(patch: Partial<Settings>) {
  app.settings = { ...app.settings, ...patch };
  saveSettings(app.settings);
  applySettings();
}

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
darkQuery.addEventListener('change', () => applySettings());

export function applySettings() {
  const s = app.settings;
  const root = document.documentElement;
  root.dataset.style = s.style;
  root.dataset.mode = s.mode === 'auto' ? (darkQuery.matches ? 'dark' : 'light') : s.mode;
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg || '#f6e7c8');
  engine.clickSound = s.clickSound;
  engine.setVolumes(s.master, s.kit, s.click);
}

let toastTimer = 0;
export function toast(message: string) {
  let el = document.getElementById('toast');
  if (!el) {
    el = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el?.classList.remove('show'), 2200);
}

type PrintHook = { before: () => void; after: () => void };
const printHooks = new Set<PrintHook>();

export function onPrint(hook: PrintHook) {
  printHooks.add(hook);
  return () => printHooks.delete(hook);
}

window.addEventListener('beforeprint', () => printHooks.forEach((x) => x.before()));
window.addEventListener('afterprint', () => printHooks.forEach((x) => x.after()));

export const href = (path: string) => `#/${path}`;
