import { encodeSheet } from '../core/codec';
import { h, rich } from '../core/dom';
import { sprite } from '../core/sprites';
import { loadProgress, starsOf } from '../core/storage';
import { L, t } from '../app';
import { allLessons, exKey, findLesson, lessonNumber, patternOf } from '../content/lookup';
import type { Block, Lesson } from '../content/types';
import { starRow } from './practice';
import { countingWidget, earQuiz, kitExplorer, kitQuiz, scoreBox, valuesWidget, type Widget } from './widgets';

export function lessonView(root: HTMLElement, [id]: string[]) {
  const found = findLesson(id);
  if (!found) {
    root.append(h('section', { class: 'panel' }, h('h1', null, t('notFound')), h('a', { class: 'btn', href: '#/' }, t('backHome'))));
    return;
  }
  const { lesson, world } = found;
  document.title = `${L(lesson.title)} · Drum Den`;
  const widgets: Widget[] = [];
  const use = (w: Widget) => {
    widgets.push(w);
    return w.el;
  };

  const block = (b: Block): HTMLElement | null => {
    if ('p' in b) return h('p', null, rich(L(b.p)));
    if ('tip' in b) return h('aside', { class: 'tip-card' }, sprite('heart', 24), h('p', null, rich(L(b.tip))));
    if ('list' in b) return h('ul', { class: 'pixel-list' }, b.list.map((item) => h('li', null, rich(L(item)))));
    if ('demo' in b) return use(scoreBox(patternOf(b.demo), { caption: L(b.caption) }));
    if ('widget' in b) {
      if (b.widget === 'kit') return use(kitExplorer());
      if (b.widget === 'counting') return use(countingWidget());
      if (b.widget === 'values') return use(valuesWidget());
    }
    return null;
  };

  const all = allLessons();
  const idx = all.findIndex((x) => x.lesson.id === lesson.id);
  const prev = all[idx - 1]?.lesson;
  const next = all[idx + 1]?.lesson;

  const exercises = lesson.exercises.map((ex, i) => {
    const p = patternOf(ex);
    const box = scoreBox(p, { compact: true });
    widgets.push(box);
    return h(
      'article',
      { class: 'exercise-card panel' },
      h(
        'header',
        null,
        h('span', { class: 'ex-num' }, String(i + 1)),
        h('h3', null, L(ex.title)),
        starRow(starsOf(exKey(lesson, ex)), 18),
      ),
      bestOf(exKey(lesson, ex)),
      h('p', null, rich(L(ex.info))),
      box.el,
      h(
        'p',
        { class: 'row no-print' },
        h('a', { class: 'btn primary', href: `#/practice/${lesson.id}/${ex.id}` }, `● ${t('practiceIt')}`),
        h(
          'button',
          {
            type: 'button',
            class: 'btn',
            title: t('editHint'),
            onclick: async () => {
              const code = await encodeSheet({ pattern: p, title: L(ex.title), info: L(ex.info) });
              location.hash = `#/studio/${code}`;
            },
          },
          `✎ ${t('customize')}`,
        ),
      ),
    );
  });

  let quiz: HTMLElement | null = null;
  if (lesson.quiz === 'kit') quiz = use(kitQuiz(`${lesson.id}/~quiz`));
  if (lesson.quiz === 'ear') quiz = use(earQuiz(`${lesson.id}/~quiz`, lesson.exercises.map((ex) => patternOf(ex))));

  const head = h(
    'header',
    { class: 'lesson-head panel' },
    h('nav', { class: 'crumbs no-print', 'aria-label': t('breadcrumbs') }, h('a', { href: '#/' }, t('navLearn')), ' › ', h('span', null, L(world.title))),
    h(
      'div',
      { class: 'lesson-title' },
      sprite(lesson.icon, 56),
      h('div', null, h('span', { class: 'node-num' }, `${t('lesson')} ${lessonNumber(lesson.id)} · ${L(world.level)}`), h('h1', null, L(lesson.title)), h('p', { class: 'lead' }, L(lesson.summary))),
    ),
  );
  head.style.setProperty('--world', world.color);

  root.append(
    h(
      'div',
      { class: 'lesson' },
      head,
      h('section', { class: 'lesson-body panel prose' }, lesson.body.map(block)),
      h('h2', { class: 'section-title' }, t('exercises')),
      h('div', { class: 'exercise-list' }, exercises),
      quiz,
      h(
        'nav',
        { class: 'lesson-nav no-print' },
        prev ? h('a', { class: 'btn', href: `#/lesson/${prev.id}` }, `← ${L(prev.title)}`) : h('span'),
        h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, t('printWorksheet')),
        next ? h('a', { class: 'btn', href: `#/lesson/${next.id}` }, `${L(next.title)} →`) : h('span'),
      ),
    ),
  );
  return () => widgets.forEach((w) => w.destroy());
}

function bestOf(key: string) {
  const best = loadProgress()[key];
  return h('p', { class: 'best-line' }, best ? t('bestScore', { score: best.score, bpm: best.bpm }) : t('noScoreYet'));
}

export function exerciseIndex(lesson: Lesson, exId: string) {
  return lesson.exercises.findIndex((e) => e.id === exId);
}
