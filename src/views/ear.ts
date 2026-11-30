import { clear, h } from '../core/dom';
import { randomGroove, randomRhythm, type Level } from '../core/generator';
import { sprite } from '../core/sprites';
import { t } from '../app';
import { practicePanel } from './practice';
import { earQuiz, type Widget } from './widgets';

const LEVELS: Level[] = [1, 2, 3, 4, 5, 6];

function levelBar(current: Level, pick: (l: Level) => void) {
  const bar = h(
    'div',
    { class: 'segbar', role: 'group', 'aria-label': t('level') },
    LEVELS.map((l) =>
      h(
        'button',
        {
          type: 'button',
          class: `seg ${l === current ? 'on' : ''}`,
          'aria-pressed': l === current ? 'true' : 'false',
          onclick: (e: Event) => {
            bar.querySelectorAll('.seg').forEach((b) => {
              b.classList.remove('on');
              b.setAttribute('aria-pressed', 'false');
            });
            (e.currentTarget as HTMLElement).classList.add('on');
            (e.currentTarget as HTMLElement).setAttribute('aria-pressed', 'true');
            pick(l);
          },
        },
        t(`level_${l}` as Parameters<typeof t>[0]),
      ),
    ),
  );
  return bar;
}

export function earView(root: HTMLElement) {
  document.title = `${t('navEar')} · Drum Den`;
  let level: Level = 2;
  let quiz: Widget | null = null;
  const holder = h('div');
  const build = () => {
    quiz?.destroy();
    clear(holder);
    const pool = Array.from({ length: 8 }, () => randomRhythm(level, 1));
    quiz = earQuiz(`tool/ear-${level}`, pool, level);
    holder.append(quiz.el);
  };
  root.append(
    h('header', { class: 'practice-head' }, h('h1', null, sprite('ear', 36), ' ', t('navEar')), h('p', { class: 'lead' }, t('earLead'))),
    h('div', { class: 'panel' }, levelBar(level, (l) => ((level = l), build()))),
    holder,
  );
  build();
  return () => quiz?.destroy();
}

export function readingView(root: HTMLElement) {
  document.title = `${t('navReading')} · Drum Den`;
  let level: Level | 'groove' = 1;
  let panel: { el: HTMLElement; destroy: () => void } | null = null;
  let count = 0;
  let total = 0;
  const holder = h('div');
  const tally = h('p', { class: 'muted' });
  const showTally = () => {
    tally.textContent = count ? t('readingTally', { n: count, avg: Math.round(total / count) }) : t('readingStart');
  };
  const build = () => {
    panel?.destroy();
    clear(holder);
    const p = level === 'groove' ? randomGroove() : randomRhythm(level, 2);
    const next = h('button', { class: 'btn primary', type: 'button', onclick: build }, `🎲 ${t('newRhythm')}`);
    panel = practicePanel({
      pattern: p,
      title: level === 'groove' ? t('randomGroove') : t('randomRhythm', { level: t(`level_${level}` as Parameters<typeof t>[0]) }),
      info: t('readingInfo'),
      key: null,
      goal: p.bpm,
      shareCode: true,
      extraActions: [next],
      onResult: (r) => {
        count += 1;
        total += r.score;
        showTally();
      },
    });
    holder.append(panel.el);
  };
  const grooveBtn = h(
    'button',
    {
      type: 'button',
      class: 'btn small ghost',
      onclick: () => {
        level = 'groove';
        build();
      },
    },
    t('randomGroove'),
  );
  showTally();
  root.append(
    h('header', { class: 'practice-head' }, h('h1', null, sprite('note', 36), ' ', t('navReading')), h('p', { class: 'lead' }, t('readingLead'))),
    h('div', { class: 'panel' }, h('div', { class: 'row' }, levelBar(1, (l) => ((level = l), build())), grooveBtn), tally),
    holder,
  );
  build();
  return () => panel?.destroy();
}
