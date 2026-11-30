import { decodeSheet } from '../core/codec';
import { clear, h } from '../core/dom';
import { sprite } from '../core/sprites';
import { loadLibrary, loadProgress, removeFromLibrary, type SavedSheet } from '../core/storage';
import { L, t, toast } from '../app';
import { allLessons, lessonStars } from '../content/lookup';
import { starRow } from './practice';

export function libraryView(root: HTMLElement) {
  document.title = `${t('navLibrary')} · Drum Den`;
  const list = h('div', { class: 'library-list' });

  function render(items: SavedSheet[]) {
    clear(list);
    if (!items.length) {
      list.append(h('div', { class: 'panel center' }, sprite('house', 64), h('p', null, t('libraryEmpty')), h('a', { class: 'btn primary', href: '#/studio' }, t('navStudio'))));
      return;
    }
    for (const item of items) {
      const meta = h('span', { class: 'muted small' }, new Date(item.savedAt).toLocaleDateString(app_locale()));
      void decodeSheet(item.code)
        .then((s) => {
          meta.textContent = `${new Date(item.savedAt).toLocaleDateString(app_locale())} · ${s.pattern.sig} · ${s.pattern.bpm} BPM · ${t(s.pattern.bars === 1 ? 'bar1' : 'bars', { n: s.pattern.bars })}`;
        })
        .catch(() => (meta.textContent = t('badLink')));
      const url = `${location.origin}${location.pathname}#/x/${item.code}`;
      list.append(
        h(
          'article',
          { class: 'panel library-item' },
          h('div', null, h('h3', null, item.title || t('untitled')), meta),
          h(
            'div',
            { class: 'row' },
            h('a', { class: 'btn primary small', href: `#/x/${item.code}` }, t('open')),
            h('a', { class: 'btn small', href: `#/studio/${item.code}` }, t('edit')),
            h(
              'button',
              {
                type: 'button',
                class: 'btn small',
                onclick: async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    toast(t('linkCopied'));
                  } catch {
                    window.prompt(t('copyThis'), url);
                  }
                },
              },
              t('shareLink'),
            ),
            h(
              'button',
              {
                type: 'button',
                class: 'btn small ghost',
                onclick: () => {
                  if (window.confirm(t('confirmDelete', { name: item.title || t('untitled') }))) render(removeFromLibrary(item.id));
                },
              },
              t('delete'),
            ),
          ),
        ),
      );
    }
  }
  render(loadLibrary());

  const progress = loadProgress();
  const quizKeys = Object.keys(progress).filter((k) => k.endsWith('/~quiz') || k.startsWith('tool/'));
  const rows = allLessons().map(({ lesson, index }) => {
    const s = lessonStars(lesson);
    return h(
      'li',
      null,
      h('a', { href: `#/lesson/${lesson.id}` }, `${index + 1}. ${L(lesson.title)}`),
      h('span', { class: 'muted small' }, ` ${s.earned}/${s.total} `),
      starRow(Math.round((s.earned / Math.max(1, s.total)) * 3), 14),
    );
  });

  root.append(
    h('header', { class: 'practice-head' }, h('h1', null, sprite('house', 36), ' ', t('navLibrary')), h('p', { class: 'lead' }, t('libraryLead'))),
    list,
    h('section', { class: 'panel' }, h('h2', null, t('yourProgress')), h('ol', { class: 'progress-list' }, rows), h('p', { class: 'muted small' }, t('quizzesDone', { n: quizKeys.length }))),
  );
}

function app_locale() {
  return document.documentElement.lang || 'en';
}
