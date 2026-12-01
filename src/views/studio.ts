import { engine } from '../core/audio';
import { decodeSheet, encodeSheet } from '../core/codec';
import { clear, h, rich } from '../core/dom';
import { renderScore, type ScoreLayout } from '../core/notation';
import {
  INSTS,
  SIGS,
  beatsPerBar,
  clampBpm,
  emptyPattern,
  reshape,
  stepsPerBar,
  subsFor,
  totalSteps,
  type Hand,
  type Hit,
  type InputMode,
  type Inst,
  type Pattern,
  type SigId,
  type Sub,
} from '../core/pattern';
import { saveToLibrary } from '../core/storage';
import { L, onPrint, t, toast } from '../app';
import { allLessons, patternOf } from '../content/lookup';
import { instName } from './widgets';

const SUB_LABEL = (sig: SigId, sub: Sub) => t(`sub_${sub}${subsFor(sig).length === 3 ? 'c' : ''}` as Parameters<typeof t>[0]);

export function studioView(root: HTMLElement, [code]: string[]) {
  document.title = `${t('navStudio')} · Drum Den`;
  let p: Pattern = emptyPattern();
  p.tracks[0].hits = [1, 1, 1, 1, 1, 1, 1, 1];
  p.tracks[1].hits = [0, 0, 1, 0, 0, 0, 1, 0];
  p.tracks[2].hits = [1, 0, 0, 0, 1, 0, 0, 0];
  let title = '';
  let info = '';
  let brush: Hit = 1;
  let painting: Hit | null = null;
  let layout: ScoreLayout | null = null;
  let playing = false;
  let alive = true;

  const form = h('div', { class: 'studio-form panel' });
  const gridWrap = h('div', { class: 'grid-wrap' });
  const scoreHost = h('div', { class: 'score' });
  const cursor = h('div', { class: 'cursor', hidden: true });
  const paper = h('div', { class: 'paper score-card' }, scoreHost, h('div', { class: 'overlay' }, cursor));
  const linkInfo = h('span', { class: 'muted small' });
  const printTitle = h('h1', { class: 'print-only' });
  const printInfo = h('p', { class: 'print-only' });

  const listenBtn = h('button', { class: 'btn', type: 'button', onclick: () => void listen() }, `▶ ${t('listen')}`);

  function changed(redrawForm = false) {
    if (playing) engine.stop();
    if (redrawForm) {
      buildForm();
      refreshAdd();
    }
    buildGrid();
    drawScore();
    void updateLink();
  }

  async function updateLink() {
    const c = await encodeSheet({ pattern: p, title, info });
    if (!alive) return;
    history.replaceState(null, '', `#/studio/${c}`);
    const url = `${location.origin}${location.pathname}#/x/${c}`;
    linkInfo.textContent = t('linkLength', { n: url.length });
    printTitle.textContent = title || t('untitled');
    printInfo.textContent = info;
    return { code: c, url };
  }

  function select<T extends string | number>(label: string, value: T, options: [T, string][], set: (v: T) => void) {
    return h(
      'label',
      { class: 'field' },
      h('span', null, label),
      h(
        'select',
        {
          onchange: (e: Event) => {
            const raw = (e.target as HTMLSelectElement).value;
            const v = (typeof value === 'number' ? Number(raw) : raw) as T;
            set(v);
          },
        },
        options.map(([v, text]) => h('option', { value: String(v), selected: v === value }, text)),
      ),
    );
  }

  function buildForm() {
    clear(form);
    const titleInput = h('input', {
      type: 'text',
      value: title,
      maxlength: 60,
      placeholder: t('titlePlaceholder'),
      oninput: (e: Event) => {
        title = (e.target as HTMLInputElement).value;
        void updateLink();
      },
    });
    const infoInput = h('textarea', {
      rows: 2,
      maxlength: 200,
      placeholder: t('infoPlaceholder'),
      oninput: (e: Event) => {
        info = (e.target as HTMLTextAreaElement).value;
        void updateLink();
      },
    });
    infoInput.value = info;
    const presets = h(
      'select',
      {
        'aria-label': t('loadPreset'),
        onchange: (e: Event) => {
          const v = (e.target as HTMLSelectElement).value;
          if (!v) return;
          const [lid, eid] = v.split('/');
          const found = allLessons().find((x) => x.lesson.id === lid);
          const ex = found?.lesson.exercises.find((x) => x.id === eid);
          if (!ex) return;
          p = structuredClone(patternOf(ex));
          title = L(ex.title);
          info = L(ex.info);
          changed(true);
        },
      },
      h('option', { value: '' }, t('loadPreset')),
      allLessons().map(({ lesson, index }) =>
        h(
          'optgroup',
          { label: `${index + 1}. ${L(lesson.title)}` },
          lesson.exercises.map((ex) => h('option', { value: `${lesson.id}/${ex.id}` }, L(ex.title))),
        ),
      ),
    );
    form.append(
      h('div', { class: 'row wide' }, h('label', { class: 'field grow' }, h('span', null, t('title')), titleInput), h('label', { class: 'field' }, h('span', null, t('startFrom')), presets)),
      h('label', { class: 'field' }, h('span', null, t('instructions')), infoInput),
      h(
        'div',
        { class: 'row' },
        select(t('timeSig'), p.sig, SIGS.map((s) => [s, s]), (v) => {
          p = reshape(p, { sig: v });
          changed(true);
        }),
        select(t('subdivision'), p.sub, subsFor(p.sig).map((s) => [s, SUB_LABEL(p.sig, s)]), (v) => {
          p = reshape(p, { sub: v as Sub });
          changed(true);
        }),
        select(t('barsLabel'), p.bars, Array.from({ length: 16 }, (_, i) => [i + 1, String(i + 1)] as [number, string]), (v) => {
          p = reshape(p, { bars: v });
          changed(true);
        }),
        h(
          'label',
          { class: 'field' },
          h('span', null, t('tempo')),
          h('input', {
            type: 'number',
            min: 30,
            max: 260,
            value: p.bpm,
            onchange: (e: Event) => {
              p = { ...p, bpm: clampBpm(Number((e.target as HTMLInputElement).value)) };
              changed(true);
            },
          }),
        ),
        select<InputMode>(t('inputMode'), p.input, [
          ['one', t('input_one')],
          ['hands', t('input_hands')],
          ['kit', t('input_kit')],
        ], (v) => {
          p = { ...p, input: v };
          if (v === 'hands' && !p.sticking) autoSticking('alt');
          changed(true);
        }),
        h(
          'label',
          { class: 'check' },
          h('input', {
            type: 'checkbox',
            checked: p.counts,
            onchange: (e: Event) => {
              p = { ...p, counts: (e.target as HTMLInputElement).checked };
              changed();
            },
          }),
          h('span', null, t('showCounts')),
        ),
        h(
          'label',
          { class: 'check' },
          h('input', {
            type: 'checkbox',
            checked: !!p.sticking,
            onchange: (e: Event) => {
              if ((e.target as HTMLInputElement).checked) autoSticking('alt');
              else p = { ...p, sticking: null, input: p.input === 'hands' ? 'one' : p.input };
              changed(true);
            },
          }),
          h('span', null, t('showSticking')),
        ),
      ),
    );
  }

  function autoSticking(kind: 'alt' | 'doubles' | 'paradiddle') {
    const seq: Hand[] =
      kind === 'alt' ? [1, 2] : kind === 'doubles' ? [1, 1, 2, 2] : [1, 2, 1, 1, 2, 1, 2, 2];
    const n = totalSteps(p);
    const sticking: Hand[] = Array(n).fill(0);
    let k = 0;
    for (let i = 0; i < n; i += 1) {
      if (p.tracks.some((tr) => tr.hits[i])) sticking[i] = seq[k++ % seq.length];
    }
    p = { ...p, sticking };
  }

  function buildGrid() {
    const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.cell : undefined;
    gridHelpEl.textContent = t('gridHelp', { beats: beatsPerBar(p.sig) });
    clear(gridWrap);
    const n = totalSteps(p);
    const perBar = stepsPerBar(p);
    const table = h('div', { class: 'seq', role: 'grid', 'aria-label': t('stepGrid') });
    table.style.setProperty('--steps', String(n));
    const cellClass = (i: number) =>
      `${i % perBar === 0 ? 'bar-start' : i % p.sub === 0 ? 'beat-start' : ''} ${Math.floor(i / p.sub) % 2 ? 'odd-beat' : ''}`;

    // Beat numbers.
    table.append(h('div', { class: 'seq-label' }));
    for (let i = 0; i < n; i += 1) {
      const inBar = i % perBar;
      table.append(h('div', { class: `seq-num ${cellClass(i)}` }, inBar % p.sub === 0 ? String(inBar / p.sub + 1) : ''));
    }

    for (const track of p.tracks) {
      table.append(
        h(
          'div',
          { class: 'seq-label', role: 'rowheader' },
          h('span', null, instName(track.inst)),
          h(
            'button',
            {
              type: 'button',
              class: 'icon-btn',
              'aria-label': t('removeTrack', { name: instName(track.inst) }),
              title: t('removeTrack', { name: instName(track.inst) }),
              disabled: p.tracks.length <= 1,
              onclick: () => {
                p = { ...p, tracks: p.tracks.filter((x) => x !== track) };
                changed(true);
              },
            },
            '×',
          ),
        ),
      );
      track.hits.forEach((v, i) => {
        const cell = h('button', {
          type: 'button',
          data: { cell: `${track.inst}-${i}` },
          class: `seq-cell v${v} ${cellClass(i)}`,
          'aria-label': `${instName(track.inst)} ${i + 1}`,
          'aria-pressed': v ? 'true' : 'false',
        });
        const apply = (value: Hit) => {
          track.hits[i] = value;
          cell.className = `seq-cell v${value} ${cellClass(i)}`;
          cell.setAttribute('aria-pressed', value ? 'true' : 'false');
        };
        cell.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          painting = track.hits[i] === brush ? 0 : brush;
          apply(painting);
          (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
        });
        cell.addEventListener('pointerenter', () => {
          if (painting !== null) apply(painting);
        });
        cell.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            apply(track.hits[i] === brush ? 0 : brush);
            changed();
          }
        });
        table.append(cell);
      });
    }

    if (p.sticking) {
      table.append(h('div', { class: 'seq-label' }, h('span', null, t('stickingRow'))));
      p.sticking.forEach((v, i) => {
        const sounding = p.tracks.some((tr) => tr.hits[i]);
        table.append(
          h(
            'button',
            {
              type: 'button',
              class: `seq-stick ${cellClass(i)}`,
              disabled: !sounding,
              'aria-label': `${t('stickingRow')} ${i + 1}`,
              onclick: () => {
                p.sticking![i] = ((v + 1) % 3) as Hand;
                changed();
              },
            },
            sounding ? (v === 1 ? 'R' : v === 2 ? 'L' : '·') : '',
          ),
        );
      });
    }
    gridWrap.append(table);
    if (focused) (gridWrap.querySelector(`[data-cell="${focused}"]`) as HTMLElement | null)?.focus();
  }

  window.addEventListener('pointerup', onUp);
  function onUp() {
    if (painting !== null) {
      painting = null;
      changed();
    }
  }

  const addSelect = h(
    'select',
    {
      'aria-label': t('addInstrument'),
      onchange: (e: Event) => {
        const inst = (e.target as HTMLSelectElement).value as Inst;
        if (!inst) return;
        const tracks = [...p.tracks, { inst, hits: Array(totalSteps(p)).fill(0) as Hit[] }];
        tracks.sort((a, b) => INSTS.indexOf(a.inst) - INSTS.indexOf(b.inst));
        p = { ...p, tracks };
        changed(true);
        refreshAdd();
      },
    },
  );
  function refreshAdd() {
    clear(addSelect);
    addSelect.append(
      h('option', { value: '' }, `+ ${t('addInstrument')}`),
      ...INSTS.filter((i) => !p.tracks.some((tr) => tr.inst === i)).map((i) => h('option', { value: i }, instName(i))),
    );
  }

  const brushBar = h(
    'div',
    { class: 'segbar', role: 'group', 'aria-label': t('brush') },
    ([
      [1, t('brushHit')],
      [2, t('brushAccent')],
      [3, t('brushGhost')],
    ] as [Hit, string][]).map(([v, label]) =>
      h(
        'button',
        {
          type: 'button',
          class: `seg ${brush === v ? 'on' : ''}`,
          'aria-pressed': brush === v ? 'true' : 'false',
          onclick: (e: Event) => {
            brush = v;
            brushBar.querySelectorAll('.seg').forEach((b) => {
              b.classList.remove('on');
              b.setAttribute('aria-pressed', 'false');
            });
            (e.currentTarget as HTMLElement).classList.add('on');
            (e.currentTarget as HTMLElement).setAttribute('aria-pressed', 'true');
          },
        },
        h('span', { class: `swatch v${v}` }),
        label,
      ),
    ),
  );

  const stickTools = h(
    'span',
    { class: 'row' },
    h('span', { class: 'small muted' }, t('autoSticking')),
    (['alt', 'doubles', 'paradiddle'] as const).map((k) =>
      h(
        'button',
        {
          type: 'button',
          class: 'btn small ghost',
          onclick: () => {
            autoSticking(k);
            changed(true);
          },
        },
        t(`stick_${k}` as Parameters<typeof t>[0]),
      ),
    ),
  );

  function drawScore(width?: number) {
    try {
      layout = renderScore(scoreHost, p, { width });
    } catch (e) {
      console.error(e);
    }
  }

  async function listen() {
    if (playing) {
      engine.stop();
      return;
    }
    await engine.ensure().catch(() => undefined);
    playing = true;
    listenBtn.textContent = `■ ${t('stop')}`;
    engine.play(
      { pattern: p, bpm: p.bpm, passes: Infinity, countIn: false, metronome: true, guide: true },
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
        onEnd: () => {
          playing = false;
          cursor.hidden = true;
          listenBtn.textContent = `▶ ${t('listen')}`;
        },
      },
    );
  }

  const gridHelpEl = h('p', { class: 'muted small' });
  const editingNote = h('div', { class: 'shared-note no-print', hidden: true });
  const actions = h(
    'div',
    { class: 'actions no-print' },
    listenBtn,
    h(
      'button',
      {
        type: 'button',
        class: 'btn primary',
        onclick: async () => {
          const r = await updateLink();
          if (r) location.hash = `#/x/${r.code}`;
        },
      },
      `● ${t('tryIt')}`,
    ),
    h(
      'button',
      {
        type: 'button',
        class: 'btn',
        onclick: async () => {
          const r = await updateLink();
          if (!r) return;
          try {
            await navigator.clipboard.writeText(r.url);
            toast(t('linkCopied'));
          } catch {
            window.prompt(t('copyThis'), r.url);
          }
        },
      },
      t('shareLink'),
    ),
    h(
      'button',
      {
        type: 'button',
        class: 'btn',
        onclick: async () => {
          const r = await updateLink();
          if (!r) return;
          saveToLibrary(title || t('untitled'), r.code);
          toast(t('savedToLibrary'));
        },
      },
      t('saveLibrary'),
    ),
    h('button', { type: 'button', class: 'btn', onclick: () => window.print() }, t('printPdf')),
    h(
      'button',
      {
        type: 'button',
        class: 'btn ghost',
        onclick: () => {
          for (const tr of p.tracks) tr.hits.fill(0);
          p.sticking?.fill(0);
          changed();
        },
      },
      t('clearAll'),
    ),
    linkInfo,
  );

  root.append(
    h(
      'div',
      { class: 'studio' },
      h('header', { class: 'practice-head no-print' }, h('h1', null, t('studioTitle')), h('p', { class: 'lead' }, t('studioLead'))),
      editingNote,
      printTitle,
      printInfo,
      form,
      h(
        'section',
        { class: 'panel no-print' },
        h('div', { class: 'row' }, brushBar, addSelect, stickTools),
        h('p', { class: 'muted small' }, t('limbsHelp')),
        gridHelpEl,
        gridWrap,
      ),
      paper,
      actions,
    ),
  );

  const unPrint = onPrint({ before: () => drawScore(720), after: () => drawScore() });
  let timer = 0;
  const onResize = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => !playing && drawScore(), 150);
  };
  window.addEventListener('resize', onResize);

  const start = () => {
    buildForm();
    refreshAdd();
    buildGrid();
    requestAnimationFrame(() => drawScore());
    void updateLink();
  };

  if (code) {
    decodeSheet(code)
      .then((sheet) => {
        if (!alive) return;
        p = sheet.pattern;
        title = sheet.title;
        info = sheet.info;
        editingNote.hidden = false;
        editingNote.append(...rich(t('editingCopy', { title: sheet.title || t('untitled') })));
        start();
      })
      .catch(() => {
        toast(t('badLink'));
        start();
      });
  } else {
    start();
  }

  return () => {
    alive = false;
    engine.stop();
    unPrint();
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('resize', onResize);
  };
}
