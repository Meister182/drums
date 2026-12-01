import { h } from '../core/dom';
import { sprite } from '../core/sprites';
import { loadLog, streak } from '../core/storage';
import { L, t } from '../app';
import { WORLDS, lessonNumber, lessonStars, nextLesson, worldStars } from '../content/lookup';
import type { SpriteName } from '../content/types';

export function homeView(root: HTMLElement) {
  document.title = `Drum Den · ${t('tagline')}`;
  const next = nextLesson();
  const log = loadLog();
  const week = Object.entries(log)
    .filter(([day]) => Date.now() - new Date(`${day}T12:00:00`).getTime() < 7 * 864e5)
    .reduce((a, [, s]) => a + s, 0);
  const totals = WORLDS.reduce(
    (acc, w) => {
      const s = worldStars(w);
      return { earned: acc.earned + s.earned, total: acc.total + s.total };
    },
    { earned: 0, total: 0 },
  );

  const hero = h(
    'section',
    { class: 'hero panel' },
    h('div', { class: 'hero-art' }, sprite('drum', 120), h('div', { class: 'hero-sticks' }, sprite('sticks', 56))),
    h(
      'div',
      { class: 'hero-text' },
      h('h1', null, t('heroTitle')),
      h('p', { class: 'lead' }, t('heroLead')),
      h(
        'p',
        { class: 'row' },
        h('a', { class: 'btn big primary', href: `#/lesson/${next.id}` }, totals.earned ? t('continueLesson', { n: lessonNumber(next.id) }) : t('startHere')),
        h('a', { class: 'btn big', href: '#/studio' }, t('teacherStudio')),
      ),
      h(
        'ul',
        { class: 'stats' },
        h('li', null, sprite('star', 20), t('statStars', { n: totals.earned, total: totals.total })),
        h('li', null, sprite('heart', 20), streak(log) ? t('statStreak', { n: streak(log) }) : t('statNoStreak')),
        h('li', null, sprite('metronome', 20), t('statWeek', { n: Math.round(week / 60) })),
      ),
    ),
  );

  const worlds = WORLDS.map((w, wi) => {
    const s = worldStars(w);
    const pct = s.total ? Math.round((s.earned / s.total) * 100) : 0;
    const bar = h('span', { class: 'bar-fill' });
    bar.style.width = `${pct}%`;
    const banner = h(
      'header',
      { class: 'world-banner' },
      sprite(w.sprite, 48),
      h(
        'div',
        null,
        h('span', { class: 'level-tag' }, `${t('world')} ${wi + 1} · ${L(w.level)}`),
        h('h2', null, L(w.title)),
        h('p', null, L(w.blurb)),
      ),
      h('div', { class: 'world-progress', title: `${s.earned}/${s.total}` }, h('span', { class: 'bar' }, bar), h('span', { class: 'small' }, `${pct}%`)),
    );
    banner.style.setProperty('--world', w.color);
    const path = h(
      'ol',
      { class: 'path' },
      w.lessons.map((lesson) => {
        const ls = lessonStars(lesson);
        const done = ls.total > 0 && ls.earned === ls.total;
        return h(
          'li',
          { class: `node ${done ? 'done' : ''} ${lesson.id === next.id ? 'current' : ''}` },
          h(
            'a',
            { href: `#/lesson/${lesson.id}` },
            h('span', { class: 'node-icon' }, sprite(lesson.icon as SpriteName, 40)),
            h(
              'span',
              { class: 'node-text' },
              h('span', { class: 'node-num' }, `${t('lesson')} ${lessonNumber(lesson.id)}`),
              h('strong', null, L(lesson.title)),
              h('span', { class: 'small muted' }, L(lesson.summary)),
              nodeProgress(ls.earned, ls.total),
            ),
          ),
        );
      }),
    );
    const sec = h('section', { class: 'world', id: w.id }, banner, path);
    sec.style.setProperty('--world', w.color);
    return sec;
  });

  const tools = toolsSection();

  root.append(hero, h('h2', { class: 'section-title' }, t('mapTitle')), ...worlds, tools);
}

export function toolsSection() {
  const tool = (href: string, icon: SpriteName, title: string, text: string) =>
    h('a', { class: 'tool-card panel', href }, sprite(icon, 40), h('strong', null, title), h('span', { class: 'small muted' }, text));

  return h(
    'section',
    { class: 'tools' },
    h('h2', null, t('toolsTitle')),
    h(
      'div',
      { class: 'tool-grid' },
      tool('#/metronome', 'metronome', t('navMetronome'), t('toolMetronome')),
      tool('#/timing', 'flag', t('navTiming'), t('toolTiming')),
      tool('#/ear', 'ear', t('navEar'), t('toolEar')),
      tool('#/reading', 'note', t('navReading'), t('toolReading')),
      tool('#/studio', 'sticks', t('navStudio'), t('toolStudio')),
      tool('#/library', 'house', t('navLibrary'), t('toolLibrary')),
      tool(`${import.meta.env.BASE_URL}legacy/`, 'tree', t('navLegacy'), t('toolLegacy')),
    ),
  );

}

export function toolsView(root: HTMLElement) {
  document.title = `${t('toolsTitle')} · Drum Den`;
  root.append(toolsSection());
}

function nodeProgress(earned: number, total: number) {
  const fill = h('span', { class: 'bar-fill' });
  fill.style.width = `${total ? Math.round((earned / total) * 100) : 0}%`;
  return h(
    'span',
    { class: 'node-progress', title: t('starsOutOf', { n: earned, total }) },
    sprite('star', 14),
    h('span', { class: 'small' }, `${earned}/${total}`),
    h('span', { class: 'bar mini' }, fill),
  );
}
