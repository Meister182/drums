import { clear, h } from '../core/dom';
import {
  EAR_LEVELS,
  FIGURES,
  METERS,
  READING_LEVELS,
  earRound,
  randomGroove,
  randomRhythmFrom,
  type EarConfig,
  type Figure,
  type Meter,
  type Similarity,
} from '../core/generator';
import { sprite } from '../core/sprites';
import { recordResult, starsOf } from '../core/storage';
import { engine } from '../core/audio';
import { t } from '../app';
import { practicePanel, starRow } from './practice';
import { answerFeedback, earRoundView } from './widgets';

type Key = Parameters<typeof t>[0];

function levelBar(count: number, current: () => number, pick: (i: number) => void) {
  const bar = h('div', { class: 'segbar levels', role: 'group', 'aria-label': t('level') });
  const draw = () => {
    clear(bar);
    for (let i = 0; i < count; i += 1) {
      const on = current() === i;
      bar.append(
        h(
          'button',
          { type: 'button', class: `seg ${on ? 'on' : ''}`, 'aria-pressed': on ? 'true' : 'false', title: t(`level_${i + 1}` as Key), onclick: () => (pick(i), draw()) },
          h('span', { class: 'level-num' }, String(i + 1)),
          h('span', { class: 'level-name' }, t(`level_${i + 1}` as Key)),
        ),
      );
    }
  };
  draw();
  return { el: bar, draw };
}

function figureChips(selected: () => Figure[], set: (f: Figure[]) => void) {
  const wrap = h('div', { class: 'chips', role: 'group', 'aria-label': t('figures') });
  const draw = () => {
    clear(wrap);
    for (const f of FIGURES) {
      const on = selected().includes(f);
      wrap.append(
        h(
          'label',
          { class: `chip ${on ? 'on' : ''}` },
          h('input', {
            type: 'checkbox',
            checked: on,
            onchange: (e: Event) => {
              const checked = (e.target as HTMLInputElement).checked;
              const next = checked ? [...selected(), f] : selected().filter((x) => x !== f);
              // Keep at least one figure that sounds.
              if (!next.some((x) => x !== 'rest')) {
                (e.target as HTMLInputElement).checked = true;
                return;
              }
              set(FIGURES.filter((x) => next.includes(x)));
              draw();
            },
          }),
          t(`fig_${f}` as Key),
        ),
      );
    }
  };
  draw();
  return { el: wrap, draw };
}

const select = <T extends string | number>(label: string, value: () => T, options: [T, string][], set: (v: T) => void) => {
  const el = h(
    'select',
    {
      onchange: (e: Event) => {
        const raw = (e.target as HTMLSelectElement).value;
        set((typeof value() === 'number' ? Number(raw) : raw) as T);
      },
    },
    options.map(([v, text]) => h('option', { value: String(v) }, text)),
  );
  const sync = () => (el.value = String(value()));
  sync();
  return { el: h('label', { class: 'field' }, h('span', null, label), el), sync };
};

export function earView(root: HTMLElement) {
  document.title = `${t('navEar')} · Drum Den`;
  let level = 1;
  let custom = false;
  let adaptive = true;
  let rounds = 10;
  const cfg: EarConfig = { meter: '4/4', bpm: 80, ...EAR_LEVELS[level] };

  const levels = levelBar(EAR_LEVELS.length, () => (custom ? -1 : level), (i) => applyLevel(i));
  const chips = figureChips(
    () => cfg.figures,
    (f) => {
      cfg.figures = f;
      markCustom();
    },
  );
  const fields = [
    select<Meter>(t('timeSig'), () => cfg.meter, METERS.map((m) => [m, m]), (v) => ((cfg.meter = v), markCustom())),
    select<number>(t('barsLabel'), () => cfg.bars, [1, 2, 4].map((n) => [n, String(n)]), (v) => ((cfg.bars = v), markCustom())),
    select<number>(t('choices'), () => cfg.choices, [2, 3, 4, 5].map((n) => [n, String(n)]), (v) => ((cfg.choices = v), markCustom())),
    select<Similarity>(
      t('similarity'),
      () => cfg.similarity,
      (['easy', 'medium', 'hard'] as Similarity[]).map((v) => [v, t(`sim_${v}` as Key)]),
      (v) => ((cfg.similarity = v), markCustom()),
    ),
    select<number>(t('rounds'), () => rounds, [5, 10, 20].map((n) => [n, String(n)]), (v) => (rounds = v)),
  ];
  const tempoOut = h('span', { class: 'small' }, `${cfg.bpm} BPM`);
  const tempo = h('input', {
    type: 'range',
    min: 50,
    max: 140,
    step: 5,
    value: cfg.bpm,
    'aria-label': t('tempo'),
    oninput: (e: Event) => {
      cfg.bpm = Number((e.target as HTMLInputElement).value);
      tempoOut.textContent = `${cfg.bpm} BPM`;
    },
  });
  const clickBox = h('input', { type: 'checkbox', checked: cfg.click, onchange: (e: Event) => ((cfg.click = (e.target as HTMLInputElement).checked), markCustom()) });
  const adaptiveBox = h('input', { type: 'checkbox', checked: adaptive, onchange: (e: Event) => (adaptive = (e.target as HTMLInputElement).checked) });
  const levelInfo = h('p', { class: 'muted small' });

  function syncAll() {
    chips.draw();
    fields.forEach((f) => f.sync());
    clickBox.checked = cfg.click;
    levels.draw();
    levelInfo.textContent = custom ? t('customLevel') : t('levelInfo', { n: level + 1, name: t(`level_${level + 1}` as Key) });
  }
  function applyLevel(i: number) {
    level = Math.max(0, Math.min(EAR_LEVELS.length - 1, i));
    custom = false;
    Object.assign(cfg, EAR_LEVELS[level]);
    syncAll();
  }
  function markCustom() {
    custom = true;
    syncAll();
  }

  // ---- session ----
  const stage = h('div', { class: 'quiz-stage' });
  const status = h('p', { class: 'quiz-progress', 'aria-live': 'polite' });
  const key = () => `tool/ear-${custom ? 'custom' : level + 1}`;
  const starsHolder = h('span');
  const showStars = () => {
    clear(starsHolder);
    starsHolder.append(starRow(starsOf(key())));
  };
  const startBtn = h('button', { class: 'btn big primary', type: 'button', onclick: () => begin() }, `● ${t('quizStart')}`);
  let round = 0;
  let right = 0;
  let streak = 0;
  let misses = 0;
  let startLevel = level;

  function begin() {
    round = 0;
    right = 0;
    streak = 0;
    misses = 0;
    startLevel = level;
    startBtn.hidden = true;
    next();
  }

  function next() {
    clear(stage);
    if (round >= rounds) return finish();
    status.textContent = t('earStatus', {
      i: round + 1,
      n: rounds,
      level: custom ? t('customShort') : String(level + 1),
      streak,
    });
    const { answer, options } = earRound(cfg);
    stage.append(
      earRoundView(answer, options, { click: cfg.click, bpm: cfg.bpm }, (ok) => {
        round += 1;
        let note = '';
        if (ok) {
          right += 1;
          streak += 1;
          misses = 0;
          if (adaptive && !custom && streak >= 3 && level < EAR_LEVELS.length - 1) {
            applyLevel(level + 1);
            streak = 0;
            note = t('levelUp', { name: t(`level_${level + 1}` as Key) });
          }
        } else {
          streak = 0;
          misses += 1;
          if (adaptive && !custom && misses >= 2 && level > 0) {
            applyLevel(level - 1);
            misses = 0;
            note = t('levelDown', { name: t(`level_${level + 1}` as Key) });
          }
        }
        const fb = answerFeedback(ok, next, round >= rounds);
        if (note) fb.append(h('span', { class: 'badge' }, note));
        stage.append(fb);
      }),
    );
  }

  function finish() {
    const score = Math.round((right / rounds) * 100);
    const stars = (score >= 90 ? 3 : score >= 75 ? 2 : score >= 50 ? 1 : 0) as 0 | 1 | 2 | 3;
    // Credit the hardest level reached, so climbing pays off.
    recordResult(`tool/ear-${custom ? 'custom' : Math.max(level, startLevel) + 1}`, stars, score, cfg.bpm);
    showStars();
    status.textContent = '';
    stage.append(
      h(
        'div',
        { class: 'panel result-card pop' },
        h('div', { class: 'result-top' }, starRow(stars, 36), h('div', { class: 'score-num' }, `${right}/${rounds}`)),
        h('p', { class: 'tip' }, custom ? t('earDoneCustom') : t('earDone', { n: level + 1, name: t(`level_${level + 1}` as Key) })),
      ),
    );
    startBtn.hidden = false;
    startBtn.textContent = `● ${t('quizAgain')}`;
  }

  syncAll();
  showStars();
  root.append(
    h('header', { class: 'practice-head' }, h('h1', null, sprite('ear', 36), ' ', t('navEar'), ' ', starsHolder), h('p', { class: 'lead' }, t('earLead'))),
    h(
      'section',
      { class: 'panel' },
      h('h2', null, t('difficulty')),
      levels.el,
      levelInfo,
      h(
        'details',
        { class: 'fine-tune' },
        h('summary', null, t('fineTune')),
        h('p', { class: 'muted small' }, t('fineTuneHelp')),
        h('h3', null, t('figures')),
        chips.el,
        h('div', { class: 'row' }, ...fields.map((f) => f.el)),
        h('div', { class: 'row' }, h('span', { class: 'label' }, t('tempo')), tempo, tempoOut),
        h('label', { class: 'check' }, clickBox, h('span', null, t('earClick'))),
      ),
      h('label', { class: 'check' }, adaptiveBox, h('span', null, t('adaptive'))),
    ),
    h('section', { class: 'panel quiz' }, status, stage, startBtn),
  );
  return () => engine.stop();
}

export function readingView(root: HTMLElement) {
  document.title = `${t('navReading')} · Drum Den`;
  let level = 0;
  let groove = false;
  let meter: Meter = '4/4';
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
    const bpm = [70, 70, 70, 60, 60, 60, 60, 60][level];
    const p = groove ? randomGroove() : randomRhythmFrom({ meter, figures: READING_LEVELS[level], bars: 2, bpm });
    const next = h('button', { class: 'btn primary', type: 'button', onclick: build }, `🎲 ${t('newRhythm')}`);
    panel = practicePanel({
      pattern: p,
      title: groove ? t('randomGroove') : t('randomRhythm', { level: t(`level_${level + 1}` as Key) }),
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
  const levels = levelBar(READING_LEVELS.length, () => (groove ? -1 : level), (i) => {
    level = i;
    groove = false;
    build();
  });
  const grooveBtn = h(
    'button',
    {
      type: 'button',
      class: 'btn small',
      onclick: () => {
        groove = true;
        levels.draw();
        build();
      },
    },
    t('randomGroove'),
  );
  const meterSel = select<Meter>(t('timeSig'), () => meter, METERS.map((m) => [m, m]), (v) => {
    meter = v;
    groove = false;
    levels.draw();
    build();
  });
  showTally();
  root.append(
    h('header', { class: 'practice-head' }, h('h1', null, sprite('note', 36), ' ', t('navReading')), h('p', { class: 'lead' }, t('readingLead'))),
    h('section', { class: 'panel' }, levels.el, h('div', { class: 'row' }, meterSel.el, grooveBtn), tally),
    holder,
  );
  build();
  return () => panel?.destroy();
}
