import '@fontsource/pixelify-sans/latin-500.css';
import '@fontsource/pixelify-sans/latin-700.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/patrick-hand/latin-400.css';
import './styles/main.css';
import { engine } from './core/audio';
import { clear, h } from './core/dom';
import { input } from './core/input';
import { sprite } from './core/sprites';
import { app, applySettings, setLang, t } from './app';
import { homeView, toolsView } from './views/home';
import { lessonView } from './views/lesson';
import { exerciseView, sharedView } from './views/exercise';
import { studioView } from './views/studio';
import { metronomeView } from './views/metronome';
import { timingView } from './views/timing';
import { earView, readingView } from './views/ear';
import { libraryView } from './views/library';
import { settingsView } from './views/settings';
import { aboutView } from './views/about';

// Links from the original table app carry the setup in the query string.
const LEGACY_PARAMS = ['sig', 'bpm', 'bars', 'm', 'mu', 'mv', 'r', 'l', 'n', 's', 'shown', 'sel'];
const query = new URLSearchParams(location.search);
if (LEGACY_PARAMS.some((k) => query.has(k))) {
  location.replace(`${import.meta.env.BASE_URL}legacy/${location.search}`);
}

export type View = (root: HTMLElement, params: string[]) => (() => void) | void;

const ROUTES: { pattern: RegExp; view: View; nav?: string }[] = [
  { pattern: /^$/, view: homeView, nav: 'learn' },
  { pattern: /^lesson\/([a-z0-9-]+)$/, view: lessonView, nav: 'learn' },
  { pattern: /^practice\/([a-z0-9-]+)\/([a-z0-9-]+)$/, view: exerciseView, nav: 'learn' },
  { pattern: /^x\/([A-Za-z0-9_-]+)$/, view: sharedView },
  { pattern: /^studio(?:\/([A-Za-z0-9_-]+))?$/, view: studioView, nav: 'studio' },
  { pattern: /^tools$/, view: toolsView, nav: 'tools' },
  { pattern: /^metronome$/, view: metronomeView, nav: 'tools' },
  { pattern: /^timing$/, view: timingView, nav: 'tools' },
  { pattern: /^ear$/, view: earView, nav: 'tools' },
  { pattern: /^reading$/, view: readingView, nav: 'tools' },
  { pattern: /^library$/, view: libraryView, nav: 'library' },
  { pattern: /^settings$/, view: settingsView, nav: 'settings' },
  { pattern: /^about$/, view: aboutView },
];

let cleanup: (() => void) | void;

function header(active?: string) {
  const link = (path: string, label: string, key: string) =>
    h('a', { href: `#/${path}`, class: active === key ? 'active' : '', 'aria-current': active === key ? 'page' : undefined }, label);
  const langBtn = (lang: 'en' | 'pt') =>
    h(
      'button',
      {
        type: 'button',
        class: `seg ${app.lang === lang ? 'on' : ''}`,
        'aria-pressed': app.lang === lang ? 'true' : 'false',
        onclick: () => {
          setLang(lang);
          route(true);
        },
      },
      lang.toUpperCase(),
    );
  const nav = h(
    'nav',
    { class: 'menu', id: 'site-menu', 'aria-label': t('mainNav') },
    link('', t('navLearn'), 'learn'),
    link('tools', t('navTools'), 'tools'),
    link('studio', t('navStudio'), 'studio'),
    link('library', t('navLibrary'), 'library'),
    link('settings', t('navSettings'), 'settings'),
    h('a', { href: `${import.meta.env.BASE_URL}legacy/` }, t('navLegacy')),
  );
  const menuBtn = h(
    'button',
    {
      type: 'button',
      class: 'menu-btn',
      'aria-expanded': 'false',
      'aria-controls': 'site-menu',
      'aria-label': t('menu'),
      onclick: () => {
        const open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
      },
    },
    '☰',
  );
  return h(
    'header',
    { class: 'site-head no-print' },
    h('a', { class: 'brand', href: '#/' }, sprite('drum', 36), h('span', null, 'Drum Den')),
    menuBtn,
    nav,
    h('div', { class: 'langs', role: 'group', 'aria-label': t('language') }, langBtn('en'), langBtn('pt')),
  );
}

function footer() {
  return h(
    'footer',
    { class: 'site-foot no-print' },
    h(
      'p',
      null,
      t('footerMade'),
      ' · ',
      h('a', { href: '#/about' }, t('navAbout')),
      ' · ',
      h('a', { href: `${import.meta.env.BASE_URL}legacy/` }, t('navLegacy')),
    ),
    h('p', { class: 'small' }, t('footerSamples')),
  );
}

/** Draw the page for the current hash. `keepScroll` keeps the position, for a language switch. */
function route(keepScroll = false) {
  const path = location.hash.replace(/^#\/?/, '');
  if (typeof cleanup === 'function') cleanup();
  cleanup = undefined;
  engine.stop();
  input.active = false;

  let match: RegExpMatchArray | null = null;
  const found = ROUTES.find((r) => (match = path.match(r.pattern)));
  document.documentElement.lang = app.lang === 'pt' ? 'pt-BR' : 'en';

  const body = document.getElementById('app')!;
  const scroll = keepScroll ? window.scrollY : 0;
  clear(body);
  const main = h('main', { id: 'main', tabindex: '-1' });
  body.append(
    h('a', { class: 'skip', href: '#main', onclick: (e: Event) => (e.preventDefault(), main.focus()) }, t('skip')),
    header(found?.nav),
    main,
    footer(),
  );
  if (!found || !match) {
    main.append(
      h(
        'section',
        { class: 'panel center' },
        sprite('drum', 96),
        h('h1', null, t('notFound')),
        h('p', null, h('a', { class: 'btn', href: '#/' }, t('backHome'))),
      ),
    );
    document.title = `Drum Den`;
  } else {
    const params = (match as RegExpMatchArray).slice(1).map((x) => x ?? '');
    cleanup = found.view(main, params);
  }
  window.scrollTo(0, scroll);
}

applySettings();
window.addEventListener('hashchange', () => route());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) engine.stop();
});

// The notation font must be ready before measuring glyphs.
const fontsReady = Promise.race([
  Promise.all([document.fonts.load('30px Bravura'), document.fonts.load('16px Nunito')]),
  new Promise((resolve) => setTimeout(resolve, 2500)),
]);
void fontsReady.then(() => route());
