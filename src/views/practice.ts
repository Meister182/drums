import qrcode from 'qrcode-generator';
import { engine, type Frame, type PassInfo } from '../core/audio';
import { encodeSheet } from '../core/codec';
import { clear, h, rich, svg } from '../core/dom';
import { Grader, windowFor, type Result, type Target } from '../core/grading';
import { input, KEY_HINT, type TapEvent } from '../core/input';
import { renderScore, type ScoreLayout } from '../core/notation';
import {
  INST_INFO,
  clampBpm,
  expectedHits,
  beatsPerBar,
  lanesFor,
  minGapSteps,
  type Inst,
  type Lane,
  type Pattern,
} from '../core/pattern';
import { sprite } from '../core/sprites';
import { loadProgress, logPractice, recordResult, saveToLibrary, starsOf } from '../core/storage';
import { app, onPrint, t, toast } from '../app';

export type PracticeSpec = {
  pattern: Pattern;
  title: string;
  info: string;
  /** Progress key; null when results are not stored. */
  key: string | null;
  goal: number;
  /** Link that reopens this exercise, used for sharing and the printed QR code. */
  link?: string;
  /** Allow sharing a compact code of this pattern. */
  shareCode?: boolean;
  onResult?: (r: Result) => void;
  extraActions?: HTMLElement[];
};

const LANE_SOUND: Record<Lane, Inst> = { any: 'sn', R: 'sn', L: 'sn', cym: 'hh', sn: 'sn', tom: 't1', bd: 'bd', hf: 'hf' };

function laneLabel(lane: Lane) {
  return t(`lane_${lane}` as Parameters<typeof t>[0]);
}

export function starRow(stars: number, size = 22) {
  return h(
    'span',
    { class: 'stars', 'aria-label': t('starsLabel', { n: stars }) },
    [1, 2, 3].map((i) => {
      const s = sprite('star', size);
      if (i > stars) s.classList.add('dim');
      return s;
    }),
  );
}

export function fnv(text: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** Pick the instrument a lane should sound with, from the pattern. */
function laneInst(p: Pattern, lane: Lane): Inst {
  if (lane === 'any' || lane === 'R' || lane === 'L') {
    const main = p.tracks.find((tr) => tr.hits.some(Boolean));
    return main?.inst ?? 'sn';
  }
  const tr = p.tracks.find((x) => INST_INFO[x.inst].lane === lane && x.hits.some(Boolean));
  return tr?.inst ?? LANE_SOUND[lane];
}

export function qrSvg(text: string, size = 120): SVGSVGElement {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const el = svg('svg', {
    viewBox: `-2 -2 ${n + 4} ${n + 4}`,
    width: size,
    height: size,
    'shape-rendering': 'crispEdges',
    class: 'qr',
  }) as SVGSVGElement;
  el.appendChild(svg('rect', { x: -2, y: -2, width: n + 4, height: n + 4, fill: '#fff' }));
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      if (qr.isDark(y, x)) el.appendChild(svg('rect', { x, y, width: 1, height: 1, fill: '#000' }));
    }
  }
  return el;
}

export function practicePanel(spec: PracticeSpec) {
  const p = spec.pattern;
  let bpm = p.bpm;
  let metronome = true;
  let countIn = true;
  let loop = false;
  let guide = false;
  let subdivide = false;
  let ramp = false;
  let rampStep = 5;
  let rampEvery = 2;
  let rampMax = Math.max(spec.goal, p.bpm + 20);
  let mode: 'idle' | 'listen' | 'test' = 'idle';
  let layout: ScoreLayout | null = null;
  let grader: Grader | null = null;
  let started = 0;
  let marks: { el: HTMLElement; pass: number }[] = [];
  let testBpm = bpm;
  const lanes = lanesFor(p);

  // ---- score ----
  const scoreHost = h('div', { class: 'score' });
  const cursor = h('div', { class: 'cursor', hidden: true });
  const overlay = h('div', { class: 'overlay' }, cursor);
  const countBadge = h('div', { class: 'countin', hidden: true });
  const paper = h('div', { class: 'paper score-card' }, scoreHost, overlay, countBadge);

  function drawScore(width?: number) {
    try {
      layout = renderScore(scoreHost, p, { width });
    } catch (err) {
      clear(scoreHost);
      scoreHost.appendChild(h('p', { class: 'muted' }, t('scoreFailed')));
      console.error(err);
    }
  }

  // ---- header ----
  const starsHolder = h('span', { class: 'head-stars' }, spec.key ? starRow(starsOf(spec.key)) : null);
  const bestLine = h('p', { class: 'best-line' });
  const showBest = () => {
    const best = spec.key ? loadProgress()[spec.key] : undefined;
    bestLine.textContent = best ? t('bestScore', { score: best.score, bpm: best.bpm }) : spec.key ? t('noScoreYet') : '';
  };
  showBest();
  const head = h(
    'header',
    { class: 'practice-head' },
    h('h1', null, spec.title, ' ', starsHolder),
    spec.info ? h('p', { class: 'lead' }, rich(spec.info)) : null,
    bestLine,
    h(
      'p',
      { class: 'meta' },
      `${p.sig} · ${t(p.bars === 1 ? 'bar1' : 'bars', { n: p.bars })} · ${t('suggested', { bpm: p.bpm })}`,
      spec.goal > p.bpm ? ` · ${t('goalTempo', { bpm: spec.goal })}` : '',
    ),
  );

  // ---- transport ----
  const listenBtn = h('button', { class: 'btn big', type: 'button', onclick: () => toggle('listen') });
  const testBtn = h('button', { class: 'btn big primary', type: 'button', onclick: () => toggle('test') });
  const bpmInput = h('input', {
    type: 'number',
    min: 30,
    max: 260,
    value: bpm,
    class: 'bpm-input',
    'aria-label': t('tempo'),
    onchange: () => setBpm(Number(bpmInput.value)),
  });
  const bpmRange = h('input', {
    type: 'range',
    min: 30,
    max: 260,
    value: bpm,
    'aria-label': t('tempo'),
    oninput: () => setBpm(Number(bpmRange.value)),
  });
  const liveBpm = h('span', { class: 'live-bpm', 'aria-live': 'off' });

  function setBpm(v: number) {
    bpm = clampBpm(v);
    bpmInput.value = String(bpm);
    bpmRange.value = String(bpm);
    // Listening follows the new tempo live; a scored test restarts so it stays fair.
    if (mode === 'listen') engine.setBpm(bpm);
    else if (mode === 'test') stop();
  }

  const check = (label: string, value: boolean, set: (v: boolean) => void, help?: string) =>
    h(
      'label',
      { class: 'check', title: help },
      h('input', {
        type: 'checkbox',
        checked: value,
        onchange: (e: Event) => {
          set((e.target as HTMLInputElement).checked);
          if (mode !== 'idle') stop();
        },
      }),
      h('span', null, label),
    );

  const num = (label: string, value: number, min: number, max: number, set: (v: number) => void) =>
    h(
      'label',
      { class: 'field small' },
      h('span', null, label),
      h('input', {
        type: 'number',
        min,
        max,
        value,
        onchange: (e: Event) => {
          const v = Math.round(Number((e.target as HTMLInputElement).value));
          set(Math.min(max, Math.max(min, Number.isFinite(v) ? v : min)));
        },
      }),
    );

  const transport = h(
    'div',
    { class: 'panel transport' },
    h('div', { class: 'row buttons' }, listenBtn, testBtn),
    h(
      'div',
      { class: 'row tempo' },
      h('span', { class: 'label' }, t('tempo')),
      h('button', { class: 'btn small', type: 'button', onclick: () => setBpm(bpm - 5), 'aria-label': '-5 BPM' }, '−5'),
      bpmInput,
      h('span', { class: 'unit' }, 'BPM'),
      h('button', { class: 'btn small', type: 'button', onclick: () => setBpm(bpm + 5), 'aria-label': '+5 BPM' }, '+5'),
      bpmRange,
      liveBpm,
    ),
    h(
      'div',
      { class: 'row toggles' },
      check(t('metronome'), metronome, (v) => (metronome = v)),
      check(t('clickSub'), subdivide, (v) => (subdivide = v)),
      check(t('countIn'), countIn, (v) => (countIn = v)),
      check(t('loop'), loop, (v) => (loop = v), t('loopHelp')),
      check(t('guide'), guide, (v) => (guide = v), t('guideHelp')),
    ),
    h(
      'details',
      { class: 'ramp' },
      h('summary', null, t('speedTrainer')),
      h('p', { class: 'muted small' }, t('speedTrainerHelp')),
      h(
        'div',
        { class: 'row' },
        check(t('on'), ramp, (v) => (ramp = v)),
        num(t('rampStep'), rampStep, 1, 20, (v) => (rampStep = v)),
        num(t('rampEvery'), rampEvery, 1, 16, (v) => (rampEvery = v)),
        num(t('rampMax'), rampMax, 40, 260, (v) => (rampMax = v)),
      ),
    ),
  );

  // ---- pads ----
  const padEls = new Map<Lane, HTMLButtonElement>();
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const feedbackPass = h('div', { class: 'muted small center' });
  const midiStatus = h('span', { class: 'muted small' });
  const padRow = h(
    'div',
    { class: `pads lanes-${lanes.length}` },
    lanes.map((lane) => {
      const pad = h(
        'button',
        { class: `pad lane-${lane}`, type: 'button', 'aria-label': laneLabel(lane) },
        h('span', { class: 'pad-name' }, laneLabel(lane)),
        h('kbd', null, KEY_HINT[p.input][lane] ?? ''),
      );
      pad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        onTap({ lane, perf: e.timeStamp, source: 'pad', velocity: 1 });
      });
      padEls.set(lane, pad);
      return pad;
    }),
  );
  const midiBtn = h(
    'button',
    {
      class: 'btn small ghost',
      type: 'button',
      onclick: async () => {
        try {
          const devices = await input.connectMidi();
          midiStatus.textContent = devices.length ? t('midiOn', { names: devices.join(', ') }) : t('midiNone');
        } catch {
          midiStatus.textContent = t('midiUnsupported');
        }
      },
    },
    t('connectMidi'),
  );
  const pads = h(
    'div',
    { class: 'panel pads-panel no-print' },
    h('p', { class: 'muted small' }, t(`padsHelp_${p.input}` as Parameters<typeof t>[0])),
    padRow,
    feedback,
    feedbackPass,
    h('div', { class: 'row' }, midiBtn, midiStatus),
  );

  // ---- results ----
  const results = h('div', { class: 'results', 'aria-live': 'polite' });

  // ---- actions ----
  const shareBtn = h('button', { class: 'btn', type: 'button', onclick: () => void share() }, t('shareLink'));
  const saveBtn = h('button', { class: 'btn', type: 'button', onclick: () => void save() }, t('saveLibrary'));
  const customizeBtn = h(
    'button',
    { class: 'btn primary', type: 'button', onclick: () => void customize() },
    `✎ ${t('customize')}`,
  );
  const printBtn = h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, t('printPdf'));
  const actions = h(
    'section',
    { class: 'panel tweak no-print' },
    spec.extraActions?.length ? h('div', { class: 'actions' }, ...spec.extraActions) : null,
    h('h2', null, t('tweakTitle')),
    h(
      'ul',
      { class: 'pixel-list' },
      h('li', null, rich(t('tweakTempo'))),
      h('li', null, rich(t('tweakNotes'))),
      h('li', null, rich(t('tweakShare'))),
    ),
    h('div', { class: 'actions' }, customizeBtn, shareBtn, saveBtn, printBtn),
  );

  const printFoot = h('div', { class: 'print-only print-foot' });

  const root = h(
    'section',
    { class: 'practice' },
    head,
    paper,
    transport,
    pads,
    results,
    actions,
    printFoot,
  );

  async function codeLink() {
    const code = await encodeSheet({ pattern: { ...p, bpm }, title: spec.title, info: spec.info });
    return { code, url: `${location.origin}${location.pathname}#/x/${code}` };
  }

  async function share() {
    let url = spec.link && !spec.shareCode ? spec.link : (await codeLink()).url;
    if (spec.link && !spec.shareCode && bpm !== p.bpm) url = (await codeLink()).url;
    try {
      await navigator.clipboard.writeText(url);
      toast(t('linkCopied'));
    } catch {
      window.prompt(t('copyThis'), url);
    }
  }

  async function save() {
    const { code } = await codeLink();
    saveToLibrary(spec.title, code);
    toast(t('savedToLibrary'));
  }

  async function customize() {
    const { code } = await codeLink();
    location.hash = `#/studio/${code}`;
  }

  // ---- playback ----
  function setButtons() {
    listenBtn.textContent = mode === 'listen' ? `■ ${t('stop')}` : `▶ ${t('listen')}`;
    testBtn.textContent = mode === 'test' ? `■ ${t('stop')}` : `● ${t('playTest')}`;
    root.classList.toggle('is-testing', mode === 'test');
    root.classList.toggle('is-playing', mode !== 'idle');
  }

  function clearMarks(before = Infinity) {
    marks = marks.filter((m) => {
      if (m.pass >= before) return true;
      m.el.remove();
      return false;
    });
  }

  function mark(step: number, lane: Lane, cls: string, pass = -1) {
    if (!layout) return;
    const pos = layout.steps[step];
    if (!pos) return;
    const m = h('span', { class: `mark ${cls}` });
    m.style.left = `${pos.x}px`;
    m.style.top = `${layout.laneY(step, lane)}px`;
    overlay.appendChild(m);
    marks.push({ el: m, pass });
  }

  function showFrame(f: Frame) {
    if (f.phase === 'countin') {
      countBadge.hidden = false;
      countBadge.textContent = String(f.beatsLeft);
      cursor.hidden = true;
      return;
    }
    countBadge.hidden = true;
    liveBpm.textContent = ramp && f.bpm !== bpm ? `→ ${f.bpm} BPM` : '';
    if (!layout) return;
    const pos = layout.steps[f.step];
    if (!pos) return;
    cursor.hidden = false;
    cursor.dataset.step = String(f.step);
    cursor.dataset.pass = String(f.pass);
    cursor.style.left = `${pos.x}px`;
    cursor.style.top = `${pos.top}px`;
    cursor.style.height = `${pos.bottom - pos.top}px`;
    if (grader) {
      const now = engine.heardAt();
      for (const miss of grader.sweep(now)) mark(miss.step, miss.lane, 'miss', miss.pass);
    }
  }

  function onPass(info: PassInfo) {
    if (!grader) return;
    testBpm = info.bpm;
    const latency = app.settings.latencyMs / 1000;
    for (const e of expectedHits(p, info.bpm)) {
      grader.add({ step: e.step, pass: info.pass, lane: e.lane, time: info.start + e.time + latency });
    }
  }

  async function toggle(next: 'listen' | 'test') {
    if (mode === next) {
      stop();
      return;
    }
    stop();
    if (!engine.ready) {
      (next === 'test' ? testBtn : listenBtn).textContent = t('loadingSounds');
    }
    try {
      await engine.ensure();
    } catch {
      toast(t('soundsFailed'));
      setButtons();
      return;
    }
    mode = next;
    input.capture = next === 'test';
    started = performance.now();
    clearMarks();
    clear(results);
    feedback.textContent = '';
    liveBpm.textContent = '';
    // About eight beats or more, so a test is long enough to judge but short enough to finish.
    const passesForTest = Math.max(1, Math.ceil(8 / (beatsPerBar(p.sig) * p.bars)));
    const totalPasses = ramp ? passesForTest * 4 : passesForTest;
    if (next === 'test') {
      // The window depends on the closest two strokes, not on the grid.
      grader = new Grader(windowFor((minGapSteps(p) * 60) / bpm / p.sub));
    } else {
      grader = null;
    }
    let passSeen = -1;
    engine.play(
      {
        pattern: p,
        bpm,
        passes: next === 'test' ? totalPasses : loop || ramp ? Infinity : 1,
        countIn: next === 'test' ? true : countIn,
        metronome,
        metroSubdivide: subdivide,
        guide: next === 'listen' ? true : guide,
        ramp: ramp ? { every: rampEvery, step: rampStep, max: rampMax } : null,
      },
      {
        onFrame: (f) => {
          if (f.phase === 'play' && f.pass !== passSeen) {
            passSeen = f.pass;
            if (next === 'test' && f.pass >= 0) feedbackPass.textContent = t('passN', { i: f.pass + 1, n: totalPasses });
            if (f.pass > 0) clearMarks(f.pass);
          }
          showFrame(f);
        },
        onPass,
        onEnd: (completed) => finish(completed),
      },
    );
    setButtons();
  }

  function stop() {
    engine.stop();
  }

  function finish(completed: boolean) {
    const wasTest = mode === 'test';
    mode = 'idle';
    input.capture = false;
    feedbackPass.textContent = '';
    cursor.hidden = true;
    countBadge.hidden = true;
    liveBpm.textContent = '';
    setButtons();
    logPractice((performance.now() - started) / 1000);
    if (!wasTest || !grader) return;
    if (!completed) {
      grader = null;
      results.appendChild(h('p', { class: 'muted' }, t('testStopped')));
      return;
    }
    grader.sweep(Infinity);
    if (!grader.targets.length) return;
    const r = grader.result(testBpm, spec.goal);
    let best = false;
    if (spec.key) {
      best = recordResult(spec.key, r.stars, r.score, testBpm);
      clear(starsHolder);
      starsHolder.appendChild(starRow(starsOf(spec.key)));
      showBest();
    }
    showResult(r, best);
    spec.onResult?.(r);
    grader = null;
  }

  function showResult(r: Result, best: boolean) {
    clear(results);
    const meter = h('div', { class: 'meter' }, h('span', { class: 'meter-mid' }));
    const dot = h('span', { class: 'meter-dot' });
    dot.style.left = `${50 + Math.max(-50, Math.min(50, r.meanMs / 2))}%`;
    meter.appendChild(dot);
    results.appendChild(
      h(
        'div',
        { class: 'panel result-card pop' },
        h(
          'div',
          { class: 'result-top' },
          starRow(r.stars, 36),
          h('div', { class: 'score-num' }, `${r.score}%`),
          best ? h('span', { class: 'badge' }, t('newBest')) : null,
        ),
        h('p', { class: 'tip' }, t(`tip_${r.tip}` as Parameters<typeof t>[0], { goal: spec.goal })),
        h(
          'ul',
          { class: 'tally' },
          h('li', { class: 'j-perfect' }, `${t('perfect')} ${r.perfect}`),
          h('li', { class: 'j-good' }, `${t('good')} ${r.good}`),
          h('li', { class: 'j-ok' }, `${t('ok')} ${r.ok}`),
          h('li', { class: 'j-miss' }, `${t('miss')} ${r.miss}`),
          h('li', { class: 'j-extra' }, `${t('extra')} ${r.extra}`),
        ),
        h(
          'div',
          { class: 'timing' },
          h('span', { class: 'small' }, t('early')),
          meter,
          h('span', { class: 'small' }, t('late')),
        ),
        h(
          'p',
          { class: 'muted small' },
          t('timingSummary', { mean: r.meanMs > 0 ? `+${r.meanMs}` : r.meanMs, spread: r.spreadMs, bpm: r.bpm }),
        ),
      ),
    );
  }

  function onTap(e: TapEvent) {
    const pad = padEls.get(e.lane) ?? (e.lane === 'any' ? padEls.values().next().value : undefined);
    if (pad) {
      pad.classList.remove('hit');
      void pad.offsetWidth;
      pad.classList.add('hit');
    }
    if (!engine.ready) void engine.ensure().catch(() => undefined);
    if (app.settings.tapSounds && e.source !== 'midi' && engine.ready) {
      engine.playInst(laneInst(p, e.lane), engine.ctx!.currentTime, 1);
    }
    if (!grader || mode !== 'test') return;
    const time = engine.heardAt(e.perf);
    const res = grader.tap({ time, lane: e.lane });
    if (res.kind === 'hit') {
      const target: Target = res.target;
      mark(target.step, target.lane, target.judgement ?? 'ok', target.pass);
      const late = (target.offset ?? 0) > 0;
      feedback.textContent =
        target.judgement === 'perfect' ? `${t('perfect')}!` : `${t(target.judgement ?? 'ok')} · ${late ? t('late') : t('early')}`;
      feedback.className = `feedback j-${target.judgement}`;
    } else {
      feedback.textContent = t('extra');
      feedback.className = 'feedback j-extra';
      if (layout) {
        // Show the stray stroke near the cursor.
        const step = Number(cursor.dataset.step ?? -1);
        if (step >= 0) mark(step, e.lane, 'extra', Number(cursor.dataset.pass ?? -1));
      }
    }
  }

  const off = input.on(onTap);
  input.mode = p.input;
  input.active = true;

  const unPrint = onPrint({
    before: () => drawScore(720),
    after: () => drawScore(),
  });

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (mode === 'idle') drawScore();
    }, 150);
  };
  window.addEventListener('resize', onResize);

  setButtons();
  // Draw after the element is in the document so widths are known.
  requestAnimationFrame(() => {
    drawScore();
    // Fill the print footer up front, so printing from the browser menu has the QR code too.
    const fill = (link: string) =>
      printFoot.append(qrSvg(link, 96), h('div', null, h('p', null, t('printScan')), h('p', { class: 'small' }, link)));
    if (spec.link && !spec.shareCode) fill(spec.link);
    else void codeLink().then(({ url }) => fill(url));
  });

  return {
    el: root,
    destroy() {
      stop();
      off();
      input.active = false;
      input.capture = false;
      unPrint();
      window.removeEventListener('resize', onResize);
    },
  };
}
