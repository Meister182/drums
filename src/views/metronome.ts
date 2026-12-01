import { engine } from '../core/audio';
import { clear, h } from '../core/dom';
import { SIGS, beatsPerBar, clampBpm, isCompound, subsFor, type Pattern, type SigId, type Sub } from '../core/pattern';
import { sprite } from '../core/sprites';
import { logPractice } from '../core/storage';
import { app, t, updateSettings } from '../app';
import type { ClickSound } from '../core/audio';

function silentBar(sig: SigId, sub: Sub): Pattern {
  const n = beatsPerBar(sig) * sub;
  return { sig, sub, bars: 1, bpm: 80, tracks: [{ inst: 'sn', hits: Array(n).fill(0) }], sticking: null, input: 'one', counts: false };
}

export function metronomeView(root: HTMLElement) {
  document.title = `${t('navMetronome')} · Drum Den`;
  let bpm = 90;
  let sig: SigId = '4/4';
  let sub: Sub = 1;
  let gap = false;
  let gapOn = 2;
  let gapOff = 2;
  let ramp = false;
  let rampStep = 2;
  let rampEvery = 4;
  let rampMax = 140;
  let running = false;
  let started = 0;
  const taps: number[] = [];

  const bpmNum = h('output', { class: 'bpm-big', 'aria-live': 'off' }, String(bpm));
  const lights = h('div', { class: 'beat-lights' });
  const bob = h('div', { class: 'bob' });
  const pendulum = h('div', { class: 'pendulum' }, bob);
  let side = 1;
  let lastFrameBpm = 0;
  const startBtn = h('button', { class: 'btn big primary', type: 'button', onclick: () => void toggle() }, `▶ ${t('start')}`);
  const range = h('input', {
    type: 'range',
    min: 30,
    max: 260,
    value: bpm,
    'aria-label': t('tempo'),
    oninput: (e: Event) => setBpm(Number((e.target as HTMLInputElement).value)),
  });

  function buildLights() {
    clear(lights);
    const beats = beatsPerBar(sig);
    for (let i = 0; i < beats; i += 1) lights.append(h('span', { class: `light ${i === 0 ? 'one' : ''}` }));
  }

  function setBpm(v: number, restart = true) {
    bpm = clampBpm(v);
    bpmNum.textContent = String(bpm);
    range.value = String(bpm);
    // Change the tempo live, so the beat carries on without a restart.
    if (running && restart) engine.setBpm(bpm);
  }

  let run = 0;
  async function start() {
    const id = ++run;
    await engine.ensure().catch(() => undefined);
    if (id !== run) return;
    // Restarting replaces the transport; the old one's end must not reset the face.
    engine.stop();
    running = true;
    if (!started) started = performance.now();
    startBtn.textContent = `■ ${t('stop')}`;
    lastFrameBpm = 0;
    const beats = beatsPerBar(sig);
    engine.play(
      {
        pattern: silentBar(sig, sub),
        bpm,
        passes: Infinity,
        countIn: false,
        metronome: true,
        metroSubdivide: sub > 1,
        guide: false,
        gap: gap ? { on: gapOn, off: gapOff } : null,
        ramp: ramp ? { every: rampEvery, step: rampStep, max: rampMax } : null,
      },
      {
        onFrame: (f) => {
          if (f.phase !== 'play') return;
          // Frames are queued ahead, so follow tempo changes made by the speed trainer only.
          if (f.bpm !== lastFrameBpm) {
            if (lastFrameBpm && f.bpm !== bpm && ramp) {
              bpm = f.bpm;
              bpmNum.textContent = String(bpm);
              range.value = String(bpm);
            }
            lastFrameBpm = f.bpm;
          }
          if (f.step % sub !== 0) return;
          const beat = Math.floor(f.step / sub) % beats;
          side = -side;
          bob.style.transitionDuration = `${60 / f.bpm}s`;
          bob.style.transform = `rotate(${side * 26}deg)`;
          lights.querySelectorAll('.light').forEach((l, i) => l.classList.toggle('lit', i === beat));
        },
        onEnd: () => {
          if (id !== run) return;
          running = false;
          startBtn.textContent = `▶ ${t('start')}`;
          bob.style.transitionDuration = '0.3s';
          bob.style.transform = 'rotate(0deg)';
          lights.querySelectorAll('.light').forEach((l) => l.classList.remove('lit'));
          if (started) logPractice((performance.now() - started) / 1000);
          started = 0;
        },
      },
    );
  }

  async function toggle() {
    if (running) {
      engine.stop();
    } else await start();
  }

  function tapTempo() {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(now);
    if (taps.length > 6) taps.shift();
    if (taps.length >= 3) {
      const gaps = taps.slice(1).map((x, i) => x - taps[i]);
      const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      setBpm(60000 / avg);
    }
  }

  const sigSel = h(
    'select',
    {
      onchange: (e: Event) => {
        sig = (e.target as HTMLSelectElement).value as SigId;
        if (!subsFor(sig).includes(sub)) sub = isCompound(sig) ? 3 : 1;
        buildSubs();
        buildLights();
        if (running) void start();
      },
    },
    SIGS.map((s) => h('option', { value: s, selected: s === sig }, s)),
  );
  const subSel = h('select', {
    onchange: (e: Event) => {
      sub = Number((e.target as HTMLSelectElement).value) as Sub;
      if (running) void start();
    },
  });
  function buildSubs() {
    clear(subSel);
    const c = isCompound(sig) ? 'c' : '';
    subsFor(sig).forEach((s) => subSel.append(h('option', { value: String(s), selected: s === sub }, t(`sub_${s}${c}` as Parameters<typeof t>[0]))));
  }
  const soundSel = h(
    'select',
    {
      onchange: (e: Event) => {
        updateSettings({ clickSound: (e.target as HTMLSelectElement).value as ClickSound });
      },
    },
    (['click', 'wood', 'bell'] as ClickSound[]).map((s) =>
      h('option', { value: s, selected: app.settings.clickSound === s }, t(`click_${s}` as Parameters<typeof t>[0])),
    ),
  );

  const numField = (label: string, value: number, min: number, max: number, set: (v: number) => void) =>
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
          set(Math.min(max, Math.max(min, Math.round(Number((e.target as HTMLInputElement).value)) || min)));
          if (running) void start();
        },
      }),
    );
  const toggleField = (label: string, value: boolean, set: (v: boolean) => void) =>
    h(
      'label',
      { class: 'check' },
      h('input', {
        type: 'checkbox',
        checked: value,
        onchange: (e: Event) => {
          set((e.target as HTMLInputElement).checked);
          if (running) void start();
        },
      }),
      h('span', null, label),
    );

  buildLights();
  buildSubs();
  setBpm(bpm, false);

  root.append(
    h(
      'section',
      { class: 'metronome-tool' },
      h('header', { class: 'practice-head' }, h('h1', null, sprite('metronome', 36), ' ', t('navMetronome')), h('p', { class: 'lead' }, t('metronomeLead'))),
      h(
        'div',
        { class: 'panel metro-face' },
        pendulum,
        h('div', { class: 'metro-readout' }, bpmNum, h('span', { class: 'unit' }, 'BPM')),
        lights,
        h(
          'div',
          { class: 'row center' },
          h('button', { class: 'btn', type: 'button', onclick: () => setBpm(bpm - 1) }, '−1'),
          h('button', { class: 'btn', type: 'button', onclick: () => setBpm(bpm - 5) }, '−5'),
          startBtn,
          h('button', { class: 'btn', type: 'button', onclick: () => setBpm(bpm + 5) }, '+5'),
          h('button', { class: 'btn', type: 'button', onclick: () => setBpm(bpm + 1) }, '+1'),
        ),
        range,
        h('div', { class: 'row center' }, h('button', { class: 'btn', type: 'button', onclick: tapTempo }, t('tapTempo'))),
      ),
      h(
        'div',
        { class: 'panel' },
        h(
          'div',
          { class: 'row' },
          h('label', { class: 'field' }, h('span', null, t('timeSig')), sigSel),
          h('label', { class: 'field' }, h('span', null, t('clickEvery')), subSel),
          h('label', { class: 'field' }, h('span', null, t('clickSound')), soundSel),
        ),
        h(
          'details',
          null,
          h('summary', null, t('gapTrainer')),
          h('p', { class: 'muted small' }, t('gapHelp')),
          h('div', { class: 'row' }, toggleField(t('on'), gap, (v) => (gap = v)), numField(t('barsOn'), gapOn, 1, 8, (v) => (gapOn = v)), numField(t('barsOff'), gapOff, 1, 8, (v) => (gapOff = v))),
        ),
        h(
          'details',
          null,
          h('summary', null, t('speedTrainer')),
          h('p', { class: 'muted small' }, t('metroRampHelp')),
          h(
            'div',
            { class: 'row' },
            toggleField(t('on'), ramp, (v) => (ramp = v)),
            numField(t('rampStep'), rampStep, 1, 20, (v) => (rampStep = v)),
            numField(t('rampEveryBars'), rampEvery, 1, 32, (v) => (rampEvery = v)),
            numField(t('rampMax'), rampMax, 40, 260, (v) => (rampMax = v)),
          ),
        ),
      ),
    ),
  );
  return () => engine.stop();
}
