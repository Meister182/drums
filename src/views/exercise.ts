import { decodeSheet } from '../core/codec';
import { h } from '../core/dom';
import { L, t } from '../app';
import { exKey, findLesson, lessonNumber, patternOf } from '../content/lookup';
import { fnv, practicePanel } from './practice';

export function exerciseView(root: HTMLElement, [lessonId, exId]: string[]) {
  const found = findLesson(lessonId);
  const ex = found?.lesson.exercises.find((e) => e.id === exId);
  if (!found || !ex) {
    root.append(h('section', { class: 'panel' }, h('h1', null, t('notFound')), h('a', { class: 'btn', href: '#/' }, t('backHome'))));
    return;
  }
  const { lesson } = found;
  const i = lesson.exercises.indexOf(ex);
  const prev = lesson.exercises[i - 1];
  const next = lesson.exercises[i + 1];
  document.title = `${L(ex.title)} · Drum Den`;
  const pattern = patternOf(ex);
  const nav = h(
    'nav',
    { class: 'crumbs no-print', 'aria-label': t('breadcrumbs') },
    h('a', { href: '#/' }, t('navLearn')),
    ' › ',
    h('a', { href: `#/lesson/${lesson.id}` }, `${lessonNumber(lesson.id)}. ${L(lesson.title)}`),
    ' › ',
    h('span', null, t('exerciseN', { i: i + 1, n: lesson.exercises.length })),
  );
  const panel = practicePanel({
    pattern,
    title: L(ex.title),
    info: L(ex.info),
    key: exKey(lesson, ex),
    goal: ex.goal ?? ex.bpm,
    link: `${location.origin}${location.pathname}#/practice/${lesson.id}/${ex.id}`,
  });
  const steps = h(
    'nav',
    { class: 'ex-steps no-print' },
    prev ? h('a', { class: 'btn', href: `#/practice/${lesson.id}/${prev.id}` }, `← ${L(prev.title)}`) : h('a', { class: 'btn', href: `#/lesson/${lesson.id}` }, `← ${t('backLesson')}`),
    next
      ? h('a', { class: 'btn primary', href: `#/practice/${lesson.id}/${next.id}` }, `${L(next.title)} →`)
      : h('a', { class: 'btn primary', href: `#/lesson/${lesson.id}` }, `${t('backLesson')} ✓`),
  );
  root.append(nav, panel.el, steps);
  return () => panel.destroy();
}

export function sharedView(root: HTMLElement, [code]: string[]) {
  let destroy: (() => void) | null = null;
  let alive = true;
  const holder = h('div', null, h('p', { class: 'muted' }, t('loadingShared')));
  root.append(holder);
  decodeSheet(code)
    .then((sheet) => {
      if (!alive) return;
      holder.replaceChildren();
      document.title = `${sheet.title || t('sharedTitle')} · Drum Den`;
      const panel = practicePanel({
        pattern: sheet.pattern,
        title: sheet.title || t('sharedTitle'),
        info: sheet.info,
        key: `x:${fnv(code)}`,
        goal: sheet.pattern.bpm,
        link: location.href,
        shareCode: true,
      });
      destroy = panel.destroy;
      holder.append(h('p', { class: 'shared-note no-print' }, t('sharedNote')), panel.el);
    })
    .catch(() => {
      if (!alive) return;
      holder.replaceChildren(
        h('section', { class: 'panel' }, h('h1', null, t('badLink')), h('p', null, t('badLinkHelp')), h('a', { class: 'btn', href: '#/' }, t('backHome'))),
      );
    });
  return () => {
    alive = false;
    destroy?.();
  };
}
