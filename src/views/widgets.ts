import { Formatter, Renderer, Stave, StaveNote, Voice, Beam, Barline } from 'vexflow/bravura';
import { engine } from '../core/audio';
import { clear, h, rich } from '../core/dom';
import { mutatePattern, sameHits, shuffle } from '../core/generator';
import { renderScore, type ScoreLayout } from '../core/notation';
import { type Inst, type Pattern, type Sub } from '../core/pattern';
import { sprite } from '../core/sprites';
import { recordResult, starsOf } from '../core/storage';
import { onPrint, t } from '../app';
import type { SpriteName } from '../content/types';
import { starRow } from './practice';

export type Widget = { el: HTMLElement; destroy: () => void };

/** A score with a Listen button and a moving cursor. */
export function scoreBox(p: Pattern, opts: { caption?: string; compact?: boolean } = {}): Widget {
  const host = h('div', { class: 'score' });
  const cursor = h('div', { class: 'cursor', hidden: true });
  const overlay = h('div', { class: 'overlay' }, cursor);
  let layout: ScoreLayout | null = null;
  let playing = false;
  const btn = h('button', { class: 'btn small', type: 'button', onclick: () => void toggle() }, `▶ ${t('listen')}`);
  const el = h(
    'figure',
    { class: `scorebox ${opts.compact ? 'compact' : ''}` },
    h('div', { class: 'paper' }, host, overlay),
    h(
      'figcaption',
      null,
      btn,
      opts.caption ? h('span', null, rich(opts.caption)) : null,
      h('span', { class: 'muted small' }, `${p.bpm} BPM`),
    ),
  );
  const draw = (width?: number) => {
    try {
      layout = renderScore(host, p, { width });
    } catch (e) {
      console.error(e);
    }
  };
  requestAnimationFrame(() => draw());
  const reset = () => {
    playing = false;
    cursor.hidden = true;
    btn.textContent = `▶ ${t('listen')}`;
  };
  async function toggle() {
    if (playing) {
      engine.stop();
      return;
    }
    try {
      await engine.ensure();
    } catch {
      return;
    }
    playing = true;
    btn.textContent = `■ ${t('stop')}`;
    engine.play(
      { pattern: p, bpm: p.bpm, passes: 2, countIn: false, metronome: true, guide: true },
      {
        onFrame: (f) => {
          if (f.phase !== 'play' || !layout) return;
          const pos = layout.steps[f.step];
          if (!pos) return;
          cursor.hidden = false;
          cursor.style.left = `${pos.x}px`;
          cursor.style.top = `${pos.top}px`;
          cursor.style.height = `${pos.bottom - pos.top}px`;
        },
        onEnd: reset,
      },
    );
  }
  let timer = 0;
  const onResize = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => !playing && draw(), 150);
  };
  window.addEventListener('resize', onResize);
  const unPrint = onPrint({ before: () => draw(680), after: () => draw() });
  return {
    el,
    destroy: () => {
      window.removeEventListener('resize', onResize);
      unPrint();
    },
  };
}

const INST_SPRITE: Record<Inst, SpriteName> = {
  cr: 'cymbal',
  rd: 'cymbal',
  hho: 'hihat',
  hh: 'hihat',
  t1: 'tom',
  sn: 'drum',
  t2: 'tom',
  ft: 'tom',
  bd: 'kick',
  hf: 'hihat',
};

export const instName = (inst: Inst) => t(`inst_${inst}` as Parameters<typeof t>[0]);

function onePattern(inst: Inst): Pattern {
  return {
    sig: '2/4',
    sub: 1,
    bars: 1,
    bpm: 80,
    tracks: [{ inst, hits: [1, 0] }],
    sticking: null,
    input: 'one',
    counts: false,
  };
}

/** Clickable drum kit: hear each piece and see where it sits on the staff. */
export function kitExplorer(): Widget {
  const staff = h('div', { class: 'score mini' });
  const name = h('h3', null, t('kitPick'));
  const desc = h('p', { class: 'muted' }, t('kitPickHelp'));
  const order: Inst[] = ['cr', 'hh', 't1', 't2', 'rd', 'hho', 'sn', 'bd', 'ft', 'hf'];
  const buttons = order.map((inst) =>
    h(
      'button',
      {
        type: 'button',
        class: `kit-piece piece-${inst}`,
        onclick: async (e: Event) => {
          const button = e.currentTarget as HTMLElement;
          el.querySelectorAll('.kit-piece').forEach((b) => b.classList.remove('on'));
          button.classList.add('on');
          await engine.ensure().catch(() => undefined);
          engine.playInst(inst, engine.ctx!.currentTime, 2);
          name.textContent = instName(inst);
          desc.textContent = t(`instHelp_${inst}` as Parameters<typeof t>[0]);
          renderScore(staff, onePattern(inst), { maxBarsPerLine: 1 });
        },
      },
      sprite(INST_SPRITE[inst], 48),
      h('span', null, instName(inst)),
    ),
  );
  requestAnimationFrame(() => renderScore(staff, onePattern('sn'), { maxBarsPerLine: 1 }));
  const el = h(
    'div',
    { class: 'widget kit-explorer panel' },
    h('div', { class: 'kit-grid' }, buttons),
    h('div', { class: 'kit-info' }, name, desc, h('div', { class: 'paper' }, staff)),
  );
  return { el, destroy: () => engine.stop() };
}

/** Light up counting syllables in time with a chosen subdivision. */
export function countingWidget(): Widget {
  const choices: { sub: Sub; label: string }[] = [
    { sub: 1, label: t('valQuarter') },
    { sub: 2, label: t('valEighth') },
    { sub: 3, label: t('valTriplet') },
    { sub: 4, label: t('valSixteenth') },
  ];
  let sub: Sub = 2;
  let bpm = 70;
  const tiles = h('div', { class: 'count-tiles' });
  const play = h('button', { class: 'btn', type: 'button', onclick: () => void toggle() }, `▶ ${t('listen')}`);
  const subs = h(
    'div',
    { class: 'segbar', role: 'group' },
    choices.map((c) =>
      h(
        'button',
        {
          type: 'button',
          class: `seg ${c.sub === sub ? 'on' : ''}`,
          onclick: (e: Event) => {
            sub = c.sub;
            subs.querySelectorAll('.seg').forEach((b) => b.classList.remove('on'));
            (e.currentTarget as HTMLElement).classList.add('on');
            engine.stop();
            build();
          },
        },
        c.label,
      ),
    ),
  );
  const syll: Record<number, string[]> = {
    1: ['1', '2', '3', '4'],
    2: ['1', '&', '2', '&', '3', '&', '4', '&'],
    3: ['1', 'tri', 'let', '2', 'tri', 'let', '3', 'tri', 'let', '4', 'tri', 'let'],
    4: ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'],
  };
  function build() {
    clear(tiles);
    tiles.className = `count-tiles sub-${sub}`;
    syll[sub].forEach((s, i) => tiles.append(h('span', { class: `tile ${i % sub === 0 ? 'beat' : ''}` }, s)));
  }
  build();
  let playing = false;
  async function toggle() {
    if (playing) {
      engine.stop();
      return;
    }
    await engine.ensure().catch(() => undefined);
    playing = true;
    play.textContent = `■ ${t('stop')}`;
    const n = 4 * sub;
    engine.play(
      {
        pattern: {
          sig: '4/4',
          sub,
          bars: 1,
          bpm,
          tracks: [{ inst: 'sn', hits: Array(n).fill(1) }],
          sticking: null,
          input: 'one',
          counts: true,
        },
        bpm,
        passes: Infinity,
        countIn: false,
        metronome: true,
        guide: true,
      },
      {
        onFrame: (f) => {
          if (f.phase !== 'play') return;
          tiles.querySelectorAll('.tile').forEach((x, i) => x.classList.toggle('lit', i === f.step));
        },
        onEnd: () => {
          playing = false;
          play.textContent = `▶ ${t('listen')}`;
          tiles.querySelectorAll('.tile').forEach((x) => x.classList.remove('lit'));
        },
      },
    );
  }
  const tempo = h('input', {
    type: 'range',
    min: 40,
    max: 120,
    value: bpm,
    'aria-label': t('tempo'),
    oninput: (e: Event) => {
      bpm = Number((e.target as HTMLInputElement).value);
      label.textContent = `${bpm} BPM`;
      if (playing) engine.stop();
    },
  });
  const label = h('span', { class: 'small' }, `${bpm} BPM`);
  const el = h(
    'div',
    { class: 'widget counting panel' },
    h('p', { class: 'muted' }, t('countingHelp')),
    subs,
    tiles,
    h('div', { class: 'row' }, play, tempo, label),
  );
  return { el, destroy: () => engine.stop() };
}

/** The note-value ladder: one bar of whole, half, quarter, eighth and sixteenth notes, and rests. */
export function valuesWidget(): Widget {
  const rows: { dur: string; count: number; key: string; sub: Sub; every: number }[] = [
    { dur: 'w', count: 1, key: 'valWhole', sub: 1, every: 4 },
    { dur: 'h', count: 2, key: 'valHalf', sub: 1, every: 2 },
    { dur: 'q', count: 4, key: 'valQuarter', sub: 1, every: 1 },
    { dur: '8', count: 8, key: 'valEighth', sub: 2, every: 1 },
    { dur: '16', count: 16, key: 'valSixteenth', sub: 4, every: 1 },
  ];
  const list = h('div', { class: 'values' });
  const hosts: { host: HTMLDivElement; dur: string; count: number }[] = [];
  for (const r of rows) {
    const host = h('div', { class: 'value-staff' });
    hosts.push({ host, dur: r.dur, count: r.count });
    const btn = h(
      'button',
      {
        type: 'button',
        class: 'btn small',
        onclick: async () => {
          await engine.ensure().catch(() => undefined);
          const n = 4 * r.sub;
          engine.play(
            {
              pattern: {
                sig: '4/4',
                sub: r.sub,
                bars: 1,
                bpm: 70,
                tracks: [{ inst: 'sn', hits: Array.from({ length: n }, (_, i) => (i % r.every === 0 ? 1 : 0)) }],
                sticking: null,
                input: 'one',
                counts: false,
              },
              bpm: 70,
              passes: 1,
              countIn: false,
              metronome: true,
              guide: true,
            },
            {},
          );
        },
      },
      '▶',
    );
    list.append(
      h(
        'div',
        { class: 'value-row' },
        h('div', { class: 'value-name' }, h('strong', null, t(r.key as Parameters<typeof t>[0])), h('span', { class: 'muted small' }, t('valCount', { n: r.count }))),
        h('div', { class: 'paper' }, host),
        btn,
      ),
    );
  }
  const draw = () => {
    for (const { host, dur, count } of hosts) {
      clear(host);
      const width = Math.max(220, host.getBoundingClientRect().width || 300);
      const r = new Renderer(host, Renderer.Backends.SVG);
      r.resize(width, 90);
      const ctx = r.getContext();
      const stave = new Stave(0, 0, width / 2 - 4);
      stave.setEndBarType(Barline.type.SINGLE);
      stave.setContext(ctx).draw();
      const notes = Array.from({ length: count }, () => new StaveNote({ keys: ['c/5'], duration: dur, clef: 'percussion', stemDirection: 1 }));
      const voice = new Voice({ numBeats: 4, beatValue: 4 }).setStrict(false).addTickables(notes);
      const beams = ['8', '16'].includes(dur) ? Beam.generateBeams(notes, { stemDirection: 1 }) : [];
      new Formatter().joinVoices([voice]).format([voice], width / 2 - 30);
      voice.draw(ctx, stave);
      beams.forEach((b) => b.setContext(ctx).draw());
      const restStave = new Stave(width / 2, 0, width / 2 - 4);
      restStave.setContext(ctx).draw();
      const rest = new StaveNote({ keys: ['b/4'], duration: `${dur}r`, clef: 'percussion' });
      const rv = new Voice({ numBeats: 4, beatValue: 4 }).setStrict(false).addTickables([rest]);
      new Formatter().joinVoices([rv]).format([rv], 40);
      rv.draw(ctx, restStave);
      const svgEl = host.querySelector('svg');
      if (svgEl) {
        svgEl.setAttribute('viewBox', `0 0 ${width} 90`);
        svgEl.style.width = '100%';
        svgEl.style.height = 'auto';
      }
    }
  };
  requestAnimationFrame(draw);
  const el = h(
    'div',
    { class: 'widget values-widget panel' },
    h('p', { class: 'muted' }, t('valuesHelp')),
    h('div', { class: 'value-head muted small' }, h('span', null, ''), h('span', null, t('valNotesRests')), h('span', null, '')),
    list,
  );
  return { el, destroy: () => engine.stop() };
}

function quizShell(title: string, key: string, rounds: number, makeRound: (done: (ok: boolean) => void) => HTMLElement): Widget {
  let round = 0;
  let right = 0;
  const stage = h('div', { class: 'quiz-stage' });
  const progress = h('span', { class: 'quiz-progress' });
  const starsHolder = h('span', null, starRow(starsOf(key)));
  const start = h('button', { class: 'btn primary', type: 'button', onclick: () => begin() }, t('quizStart'));
  const el = h(
    'section',
    { class: 'quiz panel' },
    h('h2', null, sprite('ear', 28), ' ', title, ' ', starsHolder),
    progress,
    stage,
    start,
  );
  function begin() {
    round = 0;
    right = 0;
    start.hidden = true;
    next();
  }
  function next() {
    clear(stage);
    if (round >= rounds) {
      const score = Math.round((right / rounds) * 100);
      const stars = (score >= 90 ? 3 : score >= 70 ? 2 : score >= 50 ? 1 : 0) as 0 | 1 | 2 | 3;
      recordResult(key, stars, score, 0);
      clear(starsHolder);
      starsHolder.append(starRow(starsOf(key)));
      stage.append(h('div', { class: 'result-top pop' }, starRow(stars, 36), h('div', { class: 'score-num' }, `${right}/${rounds}`)));
      progress.textContent = '';
      start.hidden = false;
      start.textContent = t('quizAgain');
      return;
    }
    progress.textContent = t('quizRound', { i: round + 1, n: rounds });
    stage.append(
      makeRound((ok) => {
        if (ok) right += 1;
        round += 1;
        stage.append(answerFeedback(ok, next, round >= rounds));
      }),
    );
  }
  return { el, destroy: () => engine.stop() };
}

/** "Correct" or "Not quite", with a button to move on when the student is ready. */
export function answerFeedback(ok: boolean, next: () => void, last: boolean) {
  const btn = h('button', { class: 'btn primary', type: 'button', onclick: next }, last ? t('quizFinish') : `${t('quizNext')} →`);
  requestAnimationFrame(() => btn.focus());
  return h(
    'div',
    { class: `quiz-feedback pop ${ok ? 'j-perfect' : 'j-miss'}`, role: 'status' },
    h('strong', null, ok ? t('quizRight') : t('quizWrong')),
    btn,
  );
}

/** One listening question: play a rhythm, pick its sheet among the options. */
export function earRoundView(
  answer: Pattern,
  options: Pattern[],
  opts: { click: boolean; bpm?: number },
  done: (ok: boolean) => void,
): HTMLElement {
  const bpm = opts.bpm ?? answer.bpm;
  const play = async () => {
    await engine.ensure().catch(() => undefined);
    engine.play(
      { pattern: answer, bpm, passes: 1, countIn: !opts.click, metronome: opts.click, guide: true },
      {},
    );
  };
  let answered = false;
  const cards = options.map((p, i) => {
    const host = h('div', { class: 'score' });
    const card = h(
      'button',
      {
        type: 'button',
        class: 'choice-card paper',
        'aria-label': t('optionN', { n: i + 1 }),
        onclick: () => {
          if (answered) return;
          answered = true;
          const ok = p === answer;
          card.classList.add(ok ? 'right' : 'wrong');
          cards[options.indexOf(answer)].classList.add('right');
          done(ok);
        },
      },
      h('span', { class: 'choice-num' }, String(i + 1)),
      host,
    );
    requestAnimationFrame(() => {
      try {
        renderScore(host, p, { counts: false, sticking: false });
      } catch (e) {
        console.error(e);
      }
    });
    return card;
  });
  void play();
  return h(
    'div',
    null,
    h('p', { class: 'row' }, t('earQuizPrompt'), h('button', { class: 'btn small', type: 'button', onclick: () => void play() }, `▶ ${t('playAgain')}`)),
    h('div', { class: 'choice-cards' }, cards),
  );
}

export function kitQuiz(key: string): Widget {
  const pool: Inst[] = ['hh', 'sn', 'bd', 'cr', 'rd', 't1', 'ft'];
  return quizShell(t('kitQuizTitle'), key, 8, (done) => {
    const answer = pool[Math.floor(Math.random() * pool.length)];
    const byEar = Math.random() < 0.5;
    const options = shuffle([answer, ...shuffle(pool.filter((x) => x !== answer)).slice(0, 3)]);
    const prompt = h('div', { class: 'quiz-prompt' });
    const staff = h('div', { class: 'score mini' });
    const playIt = async () => {
      await engine.ensure().catch(() => undefined);
      engine.playInst(answer, engine.ctx!.currentTime + 0.02, 2);
    };
    if (byEar) {
      prompt.append(
        h('p', null, t('kitQuizEar')),
        h('button', { class: 'btn', type: 'button', onclick: () => void playIt() }, `▶ ${t('playSound')}`),
      );
      void playIt();
    } else {
      prompt.append(h('p', null, t('kitQuizStaff')), h('div', { class: 'paper' }, staff));
      requestAnimationFrame(() => renderScore(staff, onePattern(answer), { maxBarsPerLine: 1 }));
    }
    let answered = false;
    const buttons = options.map((inst) =>
      h(
        'button',
        {
          type: 'button',
          class: 'btn choice',
          onclick: (e: Event) => {
            if (answered) return;
            answered = true;
            const ok = inst === answer;
            (e.currentTarget as HTMLElement).classList.add(ok ? 'right' : 'wrong');
            buttons[options.indexOf(answer)].classList.add('right');
            if (!byEar) void playIt();
            done(ok);
          },
        },
        sprite(INST_SPRITE[inst], 28),
        instName(inst),
      ),
    );
    return h('div', null, prompt, h('div', { class: 'choices' }, buttons));
  });
}

/**
 * Hear one of the lesson's rhythms and pick its sheet. The wrong answers are
 * the same rhythm with one beat changed, so the student has to listen closely.
 */
export function earQuiz(key: string, pool: Pattern[]): Widget {
  return quizShell(t('earQuizTitle'), key, 5, (done) => {
    const answer = pool[Math.floor(Math.random() * pool.length)];
    const options: Pattern[] = [answer];
    for (let guard = 0; options.length < 4 && guard < 60; guard += 1) {
      const c = mutatePattern(answer);
      if (!options.some((o) => sameHits(o, c))) options.push(c);
    }
    return earRoundView(answer, shuffle(options), { click: true }, done);
  });
}
