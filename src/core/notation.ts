import {
  Annotation,
  AnnotationVerticalJustify,
  Articulation,
  Barline,
  Beam,
  Dot,
  Formatter,
  Fraction,
  Modifier,
  Parenthesis,
  Renderer,
  Stave,
  StaveNote,
  Tuplet,
  Voice,
} from 'vexflow/bravura';
import {
  INST_INFO,
  beatsPerBar,
  countLabels,
  isCompound,
  sigParts,
  stepsPerBar,
  type Lane,
  type Pattern,
  type Track,
} from './pattern';
import { barRest, beatTokens, reduceBeat, tupletOf } from './rhythm';

export type StepPos = { x: number; top: number; bottom: number };

export type ScoreLayout = {
  /** Position of every step of the pattern, in CSS pixels inside the host. */
  steps: StepPos[];
  laneY: (step: number, lane: Lane) => number;
};

export type ScoreOptions = {
  sticking?: boolean;
  counts?: boolean;
  /** Fixed layout width, used for print. Defaults to the host width. */
  width?: number;
  maxBarsPerLine?: number;
};

const INK = '#2b2220';
const SOFT = '#8a7a6d';

const LANE_LINE: Record<Lane, number> = { cym: -0.5, tom: 0.5, sn: 1.5, any: 1.5, R: 1.5, L: 1.5, bd: 3.5, hf: 4.5 };

function voiceTracks(p: Pattern) {
  const hands = p.tracks.filter((t) => !INST_INFO[t.inst].foot);
  const feet = p.tracks.filter((t) => INST_INFO[t.inst].foot);
  const used = (ts: Track[]) => ts.some((t) => t.hits.some(Boolean));
  if (used(hands) && used(feet)) return [{ tracks: hands, dir: 1 }, { tracks: feet, dir: -1 }];
  return [{ tracks: [...hands, ...feet], dir: 1 }];
}

export function renderScore(host: HTMLElement, p: Pattern, options: ScoreOptions = {}): ScoreLayout {
  while (host.firstChild) host.removeChild(host.firstChild);
  const showSticking = options.sticking !== false && !!p.sticking;
  const showCounts = options.counts ?? p.counts;
  const perBar = stepsPerBar(p);
  const beats = beatsPerBar(p.sig);
  const cs = getComputedStyle(host);
  const inner = host.clientWidth - parseFloat(cs.paddingLeft || '0') - parseFloat(cs.paddingRight || '0');
  const width = Math.max(280, Math.floor(options.width ?? inner));
  // Width follows the busiest bar's symbols, not the grid: a fine grid with few notes stays compact.
  let busiest = 0;
  for (let bar = 0; bar < p.bars; bar += 1) {
    let count = 0;
    for (let i = bar * perBar; i < (bar + 1) * perBar; i += 1) if (p.tracks.some((t) => t.hits[i])) count += 1;
    busiest = Math.max(busiest, count);
  }
  const symbols = Math.max(busiest + beats, beats * 2);
  const minBar = 70 + symbols * (symbols > 12 ? 24 : 28);
  const firstExtra = 70;
  let barsPerLine = Math.max(1, Math.min(options.maxBarsPerLine ?? 4, Math.floor((width - firstExtra) / minBar)));
  barsPerLine = Math.min(barsPerLine, p.bars);
  // Even rows: 4 bars as 2+2 rather than 3+1.
  if (p.bars > barsPerLine && p.bars % barsPerLine !== 0) {
    for (let k = barsPerLine; k >= 2; k -= 1) {
      if (p.bars % k === 0) {
        barsPerLine = k;
        break;
      }
    }
  }
  const logical = Math.max(width, barsPerLine * minBar + firstExtra + 20);
  const scale = width / logical;
  const systems = Math.ceil(p.bars / barsPerLine);
  const staffY = 30;
  const extraRows = (showSticking ? 1 : 0) + (showCounts ? 1 : 0);
  const probe = new Stave(0, staffY, 100);
  const staffBottom = probe.getYForLine(4);
  const systemHeight = Math.ceil(staffBottom + 46 + extraRows * 20);

  const steps: StepPos[] = [];
  const laneTable: Record<Lane, number>[] = [];
  const voices = voiceTracks(p);
  const compound = isCompound(p.sig);
  const counts = countLabels(p.sig, p.sub);
  const { num, den } = sigParts(p.sig);

  for (let sys = 0; sys < systems; sys += 1) {
    const wrap = document.createElement('div');
    wrap.className = 'system';
    host.appendChild(wrap);
    const renderer = new Renderer(wrap, Renderer.Backends.SVG);
    renderer.resize(logical, systemHeight);
    const ctx = renderer.getContext();
    ctx.setFillStyle(INK);
    ctx.setStrokeStyle(INK);

    const first = sys * barsPerLine;
    const count = Math.min(barsPerLine, p.bars - first);
    const usable = logical - 20 - firstExtra;
    const barW = usable / barsPerLine;
    let x = 10;

    for (let col = 0; col < count; col += 1) {
      const bar = first + col;
      const w = barW + (col === 0 ? firstExtra : 0);
      const stave = new Stave(x, staffY, w);
      if (col === 0) {
        stave.addClef('percussion');
        if (sys === 0) stave.addTimeSignature(p.sig);
      }
      stave.setBegBarType(col === 0 ? Barline.type.SINGLE : Barline.type.NONE);
      stave.setEndBarType(bar === p.bars - 1 ? Barline.type.END : Barline.type.SINGLE);
      stave.setContext(ctx).draw();
      const top = stave.getYForLine(0);
      const bottom = stave.getYForLine(4);
      const lanes = Object.fromEntries(
        Object.entries(LANE_LINE).map(([lane, line]) => [lane, stave.getYForLine(line)]),
      ) as Record<Lane, number>;

      const barStart = bar * perBar;
      const allVoices: Voice[] = [];
      const beams: Beam[] = [];
      const tuplets: Tuplet[] = [];
      const anchors: { step: number; note: StaveNote }[] = [];

      for (const v of voices) {
        const tickables: StaveNote[] = [];
        const hitAt = (s: number) => v.tracks.filter((t) => t.hits[s]);
        const anyHit = Array.from({ length: perBar }, (_, i) => hitAt(barStart + i).length > 0).some(Boolean);
        const restKey = voices.length === 1 ? 'b/4' : v.dir === 1 ? 'e/5' : 'd/4';
        const whole = barRest(p.sig);

        if (!anyHit && whole) {
          const rest = new StaveNote({ keys: [restKey], duration: `${whole.duration}r`, dots: whole.dots, clef: 'percussion' });
          if (whole.dots) Dot.buildAndAttach([rest], { all: true });
          if (voices.length === 1) rest.setCenterAlignment(true);
          tickables.push(rest);
          anchors.push({ step: barStart, note: rest });
        } else {
          for (let b = 0; b < beats; b += 1) {
            const beatStart = barStart + b * p.sub;
            const onsets: number[] = [];
            for (let s = 0; s < p.sub; s += 1) if (hitAt(beatStart + s).length) onsets.push(s);
            const reduced = reduceBeat(p.sig, p.sub, onsets);
            const tokens = beatTokens(p.sig, reduced.sub, reduced.onsets);
            const tuplet = tupletOf(p.sig, reduced.sub);
            const beatNotes: StaveNote[] = [];
            for (const tok of tokens) {
              const step = beatStart + tok.start * reduced.factor;
              let note: StaveNote;
              if (tok.rest) {
                note = new StaveNote({ keys: [restKey], duration: `${tok.duration}r`, dots: tok.dots, clef: 'percussion' });
              } else {
                const playing = hitAt(step);
                const seen = new Set<string>();
                const keys: string[] = [];
                const ghostIdx: number[] = [];
                let accent = false;
                let open = false;
                for (const t of playing) {
                  const info = INST_INFO[t.inst];
                  const key = info.cross ? `${info.key}/x` : info.key;
                  if (seen.has(info.key)) continue;
                  seen.add(info.key);
                  if (t.hits[step] === 3) ghostIdx.push(keys.length);
                  if (t.hits[step] === 2) accent = true;
                  if (info.open) open = true;
                  keys.push(key);
                }
                note = new StaveNote({
                  keys,
                  duration: tok.duration,
                  dots: tok.dots,
                  clef: 'percussion',
                  stemDirection: v.dir,
                });
                for (const i of ghostIdx) {
                  note.addModifier(new Parenthesis(Modifier.Position.LEFT), i);
                  note.addModifier(new Parenthesis(Modifier.Position.RIGHT), i);
                }
                if (accent) {
                  note.addModifier(
                    new Articulation('a>').setPosition(v.dir === 1 ? Modifier.Position.ABOVE : Modifier.Position.BELOW),
                    0,
                  );
                }
                if (open) {
                  note.addModifier(
                    new Annotation('o').setVerticalJustification(AnnotationVerticalJustify.TOP),
                    0,
                  );
                }
              }
              if (tok.dots) Dot.buildAndAttach([note], { all: true });
              beatNotes.push(note);
              anchors.push({ step, note });
            }
            if (tuplet && beatNotes.length > 1) {
              tuplets.push(
                new Tuplet(beatNotes, {
                  numNotes: tuplet.num,
                  notesOccupied: tuplet.occupied,
                  location: v.dir === 1 ? Tuplet.LOCATION_TOP : Tuplet.LOCATION_BOTTOM,
                  bracketed: false,
                  ratioed: false,
                }),
              );
            }
            const beamable = beatNotes.filter((n) => !n.isRest());
            if (beamable.length > 1) {
              beams.push(
                ...Beam.generateBeams(beatNotes, {
                  groups: [compound ? new Fraction(3, 8) : new Fraction(1, 4)],
                  stemDirection: v.dir,
                  beamRests: true,
                  beamMiddleOnly: true,
                }),
              );
            }
            tickables.push(...beatNotes);
          }
        }
        const voice = new Voice({ numBeats: num, beatValue: den }).setStrict(false);
        voice.addTickables(tickables);
        if (voice.getTicksUsed().value() !== voice.getTotalTicks().value()) {
          console.warn(`Bar ${bar + 1} does not add up to ${p.sig}`);
        }
        allVoices.push(voice);
      }

      const formatter = new Formatter();
      formatter.joinVoices(allVoices);
      const noteWidth = stave.getNoteEndX() - stave.getNoteStartX() - 14;
      formatter.format(allVoices, noteWidth);
      allVoices.forEach((v) => v.draw(ctx, stave));
      beams.forEach((b) => b.setContext(ctx).draw());
      tuplets.forEach((t) => t.setContext(ctx).draw());

      // x for every step: anchors where a symbol starts, interpolated between.
      const known = new Map<number, number>();
      for (const a of anchors) {
        const nx = a.note.getAbsoluteX() + (a.note.isRest() ? 4 : a.note.getGlyphWidth() / 2);
        if (!known.has(a.step) || !a.note.isRest()) known.set(a.step, nx);
      }
      known.set(barStart + perBar, stave.getNoteEndX() - 6);
      const xs: number[] = [];
      for (let s = barStart; s < barStart + perBar; s += 1) {
        if (known.has(s)) {
          xs.push(known.get(s)!);
          continue;
        }
        let a = s - 1;
        while (!known.has(a) && a > barStart) a -= 1;
        let b = s + 1;
        while (!known.has(b)) b += 1;
        const xa = known.get(a) ?? stave.getNoteStartX();
        const xb = known.get(b)!;
        xs.push(xa + ((xb - xa) * (s - a)) / (b - a));
      }

      let rowY = bottom + 50;
      if (showSticking && p.sticking) {
        ctx.setFont('Nunito, Arial, sans-serif', 13, 'bold');
        ctx.setFillStyle(INK);
        xs.forEach((sx, i) => {
          const hand = p.sticking![barStart + i];
          const sounding = p.tracks.some((t) => t.hits[barStart + i]);
          if (hand && sounding) ctx.fillText(hand === 1 ? 'R' : 'L', sx - 4, rowY);
        });
        rowY += 20;
      }
      if (showCounts) {
        ctx.setFont('Nunito, Arial, sans-serif', 11, 'bold');
        ctx.setFillStyle(SOFT);
        xs.forEach((sx, i) => {
          const label = counts[i];
          if (label) ctx.fillText(label, sx - (label.length > 1 ? 6 : 3), rowY);
        });
      }
      ctx.setFont('Nunito, Arial, sans-serif', 9, 'normal');
      ctx.setFillStyle(SOFT);
      if (p.bars > 1) ctx.fillText(String(bar + 1), x + 3, top - 12);
      ctx.setFillStyle(INK);

      const sysTop = sys * systemHeight;
      xs.forEach((sx) => {
        steps.push({ x: sx * scale, top: (sysTop + top - 26) * scale, bottom: (sysTop + bottom + 26) * scale });
      });
      for (let i = 0; i < perBar; i += 1) {
        laneTable[barStart + i] = Object.fromEntries(
          Object.entries(lanes).map(([k, y]) => [k, (sysTop + y) * scale]),
        ) as Record<Lane, number>;
      }
      x += w;
    }

    const svgEl = wrap.querySelector('svg');
    if (svgEl) {
      svgEl.setAttribute('viewBox', `0 0 ${logical} ${systemHeight}`);
      svgEl.setAttribute('preserveAspectRatio', 'xMinYMin meet');
      svgEl.style.width = '100%';
      svgEl.style.height = 'auto';
      svgEl.setAttribute('role', 'img');
    }
    wrap.style.width = '';
    wrap.style.height = '';
    wrap.style.aspectRatio = `${logical} / ${systemHeight}`;
  }

  return {
    steps,
    laneY: (step, lane) => laneTable[step]?.[lane] ?? 0,
  };
}
