import { engine } from '../core/audio';
import { clear, h, svg } from '../core/dom';
import { Grader, windowFor, type Result } from '../core/grading';
import { input } from '../core/input';
import { clampBpm, type Pattern } from '../core/pattern';
import { sprite } from '../core/sprites';
import { logPractice, recordResult, starsOf } from '../core/storage';
import { app, t } from '../app';
import { starRow } from './practice';

type Mode = 'steady' | 'gap' | 'offbeat';

export function timingView(root: HTMLElement) {
  document.title = `${t('navTiming')} · Drum Den`;
  let mode: Mode = 'steady';
  let bpm = 80;
  let bars = 8;
  let running = false;
  let grader: Grader | null = null;
  let started = 0;
  let tapCount = 0;

  const chart = svg('svg', { viewBox: '0 0 400 120', class: 'timing-chart', role: 'img' }) as SVGSVGElement;
  const needle = h('div', { class: 'needle' });
  const dial = h('div', { class: 'dial' }, h('span', { class: 'dial-early' }, t('early')), h('span', { class: 'dial-mid' }), needle, h('span', { class: 'dial-late' }, t('late')));
  const readout = h('p', { class: 'readout', 'aria-live': 'polite' }, t('timingReady'));
  const results = h('div', { class: 'results', 'aria-live': 'polite' });
  const startBtn = h('button', { class: 'btn big primary', type: 'button', onclick: () => void toggle() }, `● ${t('start')}`);
  const pad = h('button', { class: 'pad lane-any big-pad', type: 'button' }, h('span', { class: 'pad-name' }, t('tapHere')), h('kbd', null, 'Space'));
  const starsHolder = h('span');
  const key = () => `tool/timing-${mode}`;
  const refreshStars = () => {
    clear(starsHolder);
    starsHolder.append(starRow(starsOf(key())));
  };

  function drawChartBase() {
    clear(chart);
    chart.append(
      svg('rect', { x: 0, y: 0, width: 400, height: 120, class: 'chart-bg' }),
      svg('line', { x1: 0, y1: 60, x2: 400, y2: 60, class: 'chart-mid', 'stroke-dasharray': '4 4' }),
      svg('text', { x: 4, y: 14, 'font-size': 10, class: 'chart-label' }, document.createTextNode(`${t('late')} +100 ms`)),
      svg('text', { x: 4, y: 116, 'font-size': 10, class: 'chart-label' }, document.createTextNode(`${t('early')} −100 ms`)),
    );
  }

  function pattern(): Pattern {
    if (mode === 'offbeat') {
      return { sig: '4/4', sub: 2, bars: 1, bpm, tracks: [{ inst: 'sn', hits: [0, 1, 0, 1, 0, 1, 0, 1] }], sticking: null, input: 'one', counts: true };
    }
    return { sig: '4/4', sub: 1, bars: 1, bpm, tracks: [{ inst: 'sn', hits: [1, 1, 1, 1] }], sticking: null, input: 'one', counts: true };
  }

  async function toggle() {
    if (running) {
      engine.stop();
      return;
    }
    await engine.ensure().catch(() => undefined);
    running = true;
    started = performance.now();
    tapCount = 0;
    clear(results);
    drawChartBase();
    const p = pattern();
    grader = new Grader(windowFor(60 / bpm / p.sub));
    startBtn.textContent = `■ ${t('stop')}`;
    readout.textContent = t('timingGo');
    input.mode = 'one';
    input.active = true;
    input.capture = true;
    engine.play(
      {
        pattern: p,
        bpm,
        passes: bars,
        countIn: true,
        metronome: true,
        guide: false,
        gap: mode === 'gap' ? { on: 2, off: 2 } : null,
      },
      {
        onPass: (info) => {
          const lat = app.settings.latencyMs / 1000;
          p.tracks[0].hits.forEach((v, i) => {
            if (v) grader?.add({ step: i, pass: info.pass, lane: 'any', time: info.start + i * info.stepDur + lat });
          });
        },
        onFrame: (f) => {
          if (f.phase === 'countin') readout.textContent = t('countInN', { n: f.beatsLeft });
          else if (grader) grader.sweep(engine.heardAt());
        },
        onEnd: (completed) => finish(completed),
      },
    );
  }

  function finish(completed: boolean) {
    running = false;
    input.capture = false;
    startBtn.textContent = `● ${t('start')}`;
    logPractice((performance.now() - started) / 1000);
    if (!grader || !completed) {
      readout.textContent = t('timingReady');
      grader = null;
      return;
    }
    grader.sweep(Infinity);
    const r: Result = grader.result(bpm, 0);
    recordResult(key(), r.stars, r.score, bpm);
    refreshStars();
    readout.textContent = '';
    results.append(
      h(
        'div',
        { class: 'panel result-card pop' },
        h('div', { class: 'result-top' }, starRow(r.stars, 36), h('div', { class: 'score-num' }, `${r.score}%`)),
        h('p', { class: 'tip' }, t(`tip_${r.tip}` as Parameters<typeof t>[0], { goal: bpm })),
        h('p', { class: 'muted small' }, t('timingSummary', { mean: r.meanMs > 0 ? `+${r.meanMs}` : r.meanMs, spread: r.spreadMs, bpm })),
      ),
    );
    grader = null;
  }

  const off = input.on((e) => {
    pad.classList.remove('hit');
    void pad.offsetWidth;
    pad.classList.add('hit');
    if (app.settings.tapSounds && e.source !== 'midi' && engine.ready) engine.playInst('sn', engine.ctx!.currentTime);
    if (!grader || !running) return;
    const res = grader.tap({ time: engine.heardAt(e.perf), lane: 'any' });
    tapCount += 1;
    if (res.kind === 'hit') {
      const ms = (res.target.offset ?? 0) * 1000;
      const clamped = Math.max(-100, Math.min(100, ms));
      needle.style.transform = `rotate(${clamped * 0.8}deg)`;
      readout.textContent = `${ms > 0 ? '+' : ''}${Math.round(ms)} ms · ${t(res.target.judgement ?? 'ok')}`;
      const x = Math.min(396, 4 + tapCount * (392 / Math.max(8, bars * 4)));
      chart.append(
        svg('circle', {
          cx: x,
          cy: 60 - clamped * 0.55,
          r: 3.5,
          class: `dot j-${res.target.judgement}`,
        }),
      );
    } else {
      readout.textContent = t('extra');
    }
  });
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    input.emit({ lane: 'any', perf: e.timeStamp, source: 'pad', velocity: 1 });
  });
  input.mode = 'one';
  input.active = true;

  const modeBar = h(
    'div',
    { class: 'segbar', role: 'group', 'aria-label': t('mode') },
    (['steady', 'gap', 'offbeat'] as Mode[]).map((m) =>
      h(
        'button',
        {
          type: 'button',
          class: `seg ${m === mode ? 'on' : ''}`,
          onclick: (e: Event) => {
            if (running) return;
            mode = m;
            modeBar.querySelectorAll('.seg').forEach((b) => b.classList.remove('on'));
            (e.currentTarget as HTMLElement).classList.add('on');
            help.textContent = t(`timing_${m}_help` as Parameters<typeof t>[0]);
            refreshStars();
          },
        },
        t(`timing_${m}` as Parameters<typeof t>[0]),
      ),
    ),
  );
  const help = h('p', { class: 'muted' }, t('timing_steady_help'));
  drawChartBase();
  refreshStars();

  root.append(
    h(
      'section',
      { class: 'timing-tool' },
      h('header', { class: 'practice-head' }, h('h1', null, sprite('flag', 36), ' ', t('navTiming'), ' ', starsHolder), h('p', { class: 'lead' }, t('timingLead'))),
      h(
        'div',
        { class: 'panel' },
        modeBar,
        help,
        h(
          'div',
          { class: 'row' },
          h('label', { class: 'field' }, h('span', null, t('tempo')), h('input', { type: 'number', min: 40, max: 200, value: bpm, onchange: (e: Event) => (bpm = clampBpm(Number((e.target as HTMLInputElement).value))) })),
          h(
            'label',
            { class: 'field' },
            h('span', null, t('barsLabel')),
            h('select', { onchange: (e: Event) => (bars = Number((e.target as HTMLSelectElement).value)) }, [4, 8, 16].map((n) => h('option', { value: String(n), selected: n === bars }, String(n)))),
          ),
          startBtn,
        ),
      ),
      h('div', { class: 'panel timing-stage' }, dial, readout, pad, h('div', { class: 'paper' }, chart)),
      results,
    ),
  );
  return () => {
    off();
    input.active = false;
    input.capture = false;
    engine.stop();
  };
}
