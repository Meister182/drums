import { engine, type ClickSound } from '../core/audio';
import { h } from '../core/dom';
import { Grader } from '../core/grading';
import { input, KEYMAP } from '../core/input';
import type { Lane } from '../core/pattern';
import { sprite } from '../core/sprites';
import { STYLES, exportBackup, importBackup, loadSettings, resetProgress, type Mode } from '../core/storage';
import { app, applySettings, t, toast, updateSettings } from '../app';

export function settingsView(root: HTMLElement) {
  document.title = `${t('navSettings')} · Drum Den`;
  const s = app.settings;

  const slider = (label: string, value: number, set: (v: number) => void) =>
    h(
      'label',
      { class: 'field' },
      h('span', null, label),
      h('input', { type: 'range', min: 0, max: 100, value: Math.round(value * 100), oninput: (e: Event) => set(Number((e.target as HTMLInputElement).value) / 100) }),
    );

  // ---- latency calibration ----
  const latencyOut = h('output', { class: 'latency-out' }, `${s.latencyMs} ms`);
  const latencyRange = h('input', {
    type: 'range',
    min: -150,
    max: 250,
    value: s.latencyMs,
    'aria-label': t('latency'),
    oninput: (e: Event) => {
      const v = Number((e.target as HTMLInputElement).value);
      updateSettings({ latencyMs: v });
      latencyOut.textContent = `${v} ms`;
    },
  });
  const calStatus = h('p', { class: 'muted', 'aria-live': 'polite' });
  const calPad = h('button', { type: 'button', class: 'pad lane-any' }, h('span', { class: 'pad-name' }, t('tapHere')), h('kbd', null, 'Space'));
  let grader: Grader | null = null;
  const off = input.on((e) => {
    calPad.classList.remove('hit');
    void calPad.offsetWidth;
    calPad.classList.add('hit');
    if (grader) grader.tap({ time: engine.heardAt(e.perf), lane: 'any' });
  });
  calPad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    input.emit({ lane: 'any', perf: e.timeStamp, source: 'pad', velocity: 1 });
  });
  const calBtn = h(
    'button',
    {
      type: 'button',
      class: 'btn primary',
      onclick: async () => {
        await engine.ensure().catch(() => undefined);
        grader = new Grader(0.25);
        input.mode = 'one';
        input.active = true;
        input.capture = true;
        calStatus.textContent = t('calibrating');
        engine.play(
          {
            pattern: { sig: '4/4', sub: 1, bars: 1, bpm: 90, tracks: [{ inst: 'sn', hits: [0, 0, 0, 0] }], sticking: null, input: 'one', counts: false },
            bpm: 90,
            passes: 4,
            countIn: true,
            metronome: true,
            guide: false,
          },
          {
            onPass: (info) => {
              for (let i = 0; i < 4; i += 1) grader?.add({ step: i, pass: info.pass, lane: 'any', time: info.start + i * info.stepDur });
            },
            onEnd: (completed) => {
              input.capture = false;
              if (!grader) return;
              if (!completed) {
                grader = null;
                calStatus.textContent = '';
                return;
              }
              const offsets = grader.targets
                .filter((x) => x.offset !== undefined && x.pass > 0)
                .map((x) => x.offset! * 1000)
                .sort((a, b) => a - b);
              grader = null;
              if (offsets.length < 6) {
                calStatus.textContent = t('calibrateFail');
                return;
              }
              const median = Math.round(offsets[Math.floor(offsets.length / 2)]);
              updateSettings({ latencyMs: median });
              latencyRange.value = String(median);
              latencyOut.textContent = `${median} ms`;
              calStatus.textContent = t('calibrateDone', { ms: median });
            },
          },
        );
      },
    },
    t('calibrate'),
  );

  const midiStatus = h('span', { class: 'muted small' });
  const fileInput = h('input', {
    type: 'file',
    accept: 'application/json,.json',
    class: 'visually-hidden',
    onchange: async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file || file.size > 2_000_000) return;
      const ok = importBackup(await file.text());
      toast(ok ? t('importDone') : t('importFail'));
      if (ok) {
        app.settings = loadSettings();
        applySettings();
        location.reload();
      }
    },
  });

  const keyRows = (['one', 'hands', 'kit'] as const).map((mode) => {
    const byLane = new Map<Lane, string[]>();
    Object.entries(KEYMAP[mode]).forEach(([code, lane]) => {
      const list = byLane.get(lane) ?? [];
      list.push(code.replace(/^Key/, '').replace('Arrow', '').replace('Space', 'Space'));
      byLane.set(lane, list);
    });
    return h(
      'tr',
      null,
      h('th', { scope: 'row' }, t(`input_${mode}` as Parameters<typeof t>[0])),
      h('td', null, [...byLane.entries()].map(([lane, keys]) => h('span', { class: 'keychip' }, `${t(`lane_${lane}` as Parameters<typeof t>[0])}: `, keys.map((k) => h('kbd', null, k))))),
    );
  });

  root.append(
    h('header', { class: 'practice-head' }, h('h1', null, sprite('sticks', 36), ' ', t('navSettings'))),
    h(
      'section',
      { class: 'panel settings' },
      h('h2', null, t('sound')),
      slider(t('volMaster'), s.master, (v) => updateSettings({ master: v })),
      slider(t('volKit'), s.kit, (v) => updateSettings({ kit: v })),
      slider(t('volClick'), s.click, (v) => updateSettings({ click: v })),
      h(
        'label',
        { class: 'field' },
        h('span', null, t('clickSound')),
        h(
          'select',
          { onchange: (e: Event) => updateSettings({ clickSound: (e.target as HTMLSelectElement).value as ClickSound }) },
          (['click', 'wood', 'bell'] as ClickSound[]).map((c) => h('option', { value: c, selected: s.clickSound === c }, t(`click_${c}` as Parameters<typeof t>[0]))),
        ),
      ),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: s.tapSounds, onchange: (e: Event) => updateSettings({ tapSounds: (e.target as HTMLInputElement).checked }) }), h('span', null, t('tapSounds'))),
    ),
    h(
      'section',
      { class: 'panel settings' },
      h('h2', null, t('latency')),
      h('p', { class: 'muted' }, t('latencyHelp')),
      h('div', { class: 'row' }, calBtn, calPad),
      calStatus,
      h('div', { class: 'row' }, latencyRange, latencyOut),
    ),
    h(
      'section',
      { class: 'panel settings' },
      h('h2', null, t('inputTitle')),
      h('table', { class: 'keys' }, h('tbody', null, keyRows)),
      h('p', { class: 'muted' }, t('midiHelp')),
      h(
        'div',
        { class: 'row' },
        h(
          'button',
          {
            type: 'button',
            class: 'btn',
            onclick: async () => {
              try {
                const d = await input.connectMidi();
                midiStatus.textContent = d.length ? t('midiOn', { names: d.join(', ') }) : t('midiNone');
              } catch {
                midiStatus.textContent = t('midiUnsupported');
              }
            },
          },
          t('connectMidi'),
        ),
        midiStatus,
      ),
    ),
    h(
      'section',
      { class: 'panel settings' },
      h('h2', null, t('look')),
      h('p', { class: 'muted' }, t('lookHelp')),
      h(
        'div',
        { class: 'style-picker', role: 'radiogroup', 'aria-label': t('styleLabel') },
        STYLES.map((style) =>
          h(
            'label',
            { class: `style-card style-${style}` },
            h('input', {
              type: 'radio',
              name: 'style',
              value: style,
              checked: s.style === style,
              onchange: () => updateSettings({ style }),
            }),
            h('span', { class: 'style-swatch', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')),
            h('strong', null, t(`style_${style}` as Parameters<typeof t>[0])),
            h('span', { class: 'small muted' }, t(`styleHelp_${style}` as Parameters<typeof t>[0])),
          ),
        ),
      ),
      h(
        'label',
        { class: 'field' },
        h('span', null, t('modeLabel')),
        h(
          'select',
          { onchange: (e: Event) => updateSettings({ mode: (e.target as HTMLSelectElement).value as Mode }) },
          (['auto', 'light', 'dark'] as Mode[]).map((v) => h('option', { value: v, selected: s.mode === v }, t(`mode_${v}` as Parameters<typeof t>[0]))),
        ),
      ),
    ),
    h(
      'section',
      { class: 'panel settings' },
      h('h2', null, t('yourData')),
      h('p', { class: 'muted' }, t('dataHelp')),
      h(
        'div',
        { class: 'row' },
        h(
          'button',
          {
            type: 'button',
            class: 'btn',
            onclick: () => {
              const blob = new Blob([exportBackup()], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = h('a', { href: url, download: `drum-den-backup-${new Date().toISOString().slice(0, 10)}.json` });
              document.body.append(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            },
          },
          t('exportData'),
        ),
        h('button', { type: 'button', class: 'btn', onclick: () => fileInput.click() }, t('importData')),
        fileInput,
        h(
          'button',
          {
            type: 'button',
            class: 'btn ghost',
            onclick: () => {
              if (window.confirm(t('confirmReset'))) {
                resetProgress();
                toast(t('resetDone'));
              }
            },
          },
          t('resetProgress'),
        ),
      ),
    ),
  );
  return () => {
    off();
    input.active = false;
    input.capture = false;
    engine.stop();
  };
}
