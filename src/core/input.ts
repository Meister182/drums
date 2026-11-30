import type { InputMode, Lane } from './pattern';

export type TapEvent = { lane: Lane; perf: number; source: 'key' | 'pad' | 'midi'; velocity: number };
type Handler = (e: TapEvent) => void;

export const KEYMAP: Record<InputMode, Record<string, Lane>> = {
  one: { Space: 'any', KeyF: 'any', KeyJ: 'any', KeyD: 'any', KeyK: 'any', Enter: 'any' },
  hands: { KeyF: 'L', KeyD: 'L', ArrowLeft: 'L', KeyJ: 'R', KeyK: 'R', ArrowRight: 'R' },
  kit: { KeyJ: 'cym', KeyK: 'tom', KeyF: 'sn', KeyD: 'sn', Space: 'bd', KeyB: 'bd', KeyC: 'hf' },
};

/** Key labels shown on pads, per lane. */
export const KEY_HINT: Record<InputMode, Partial<Record<Lane, string>>> = {
  one: { any: 'Space / F / J' },
  hands: { L: 'F', R: 'J' },
  kit: { cym: 'J', tom: 'K', sn: 'F', bd: 'Space', hf: 'C' },
};

// General MIDI percussion notes to lanes.
const GM: Record<number, Lane> = {
  35: 'bd',
  36: 'bd',
  37: 'sn',
  38: 'sn',
  39: 'sn',
  40: 'sn',
  41: 'tom',
  43: 'tom',
  45: 'tom',
  47: 'tom',
  48: 'tom',
  50: 'tom',
  42: 'cym',
  44: 'hf',
  46: 'cym',
  49: 'cym',
  51: 'cym',
  52: 'cym',
  53: 'cym',
  55: 'cym',
  57: 'cym',
  59: 'cym',
};

class InputBus {
  private handlers = new Set<Handler>();
  mode: InputMode = 'one';
  active = false;
  /** While a test runs, every mapped key is a stroke, even on a focused button. */
  capture = false;
  midi: MIDIAccess | null = null;
  midiDevices: string[] = [];

  constructor() {
    window.addEventListener('keydown', this.onKey, { capture: true });
  }

  on(handler: Handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  emit(e: TapEvent) {
    this.handlers.forEach((h) => h(e));
  }

  private onKey = (e: KeyboardEvent) => {
    if (!this.active || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    const typing =
      target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
    if (typing && (target as HTMLInputElement).type !== 'range' && (target as HTMLInputElement).type !== 'checkbox') {
      return;
    }
    const lane = KEYMAP[this.mode][e.code];
    if (!lane) return;
    const control = target?.closest('button, a, summary, [role="button"], input, select');
    if (!this.capture && control && ['Space', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.code)) return;
    e.preventDefault();
    this.emit({ lane, perf: e.timeStamp, source: 'key', velocity: 1 });
  };

  async connectMidi(): Promise<string[]> {
    if (!('requestMIDIAccess' in navigator)) throw new Error('unsupported');
    if (!this.midi) {
      this.midi = await navigator.requestMIDIAccess();
      this.midi.onstatechange = () => this.bindMidi();
    }
    this.bindMidi();
    return this.midiDevices;
  }

  private bindMidi() {
    if (!this.midi) return;
    this.midiDevices = [];
    this.midi.inputs.forEach((input) => {
      this.midiDevices.push(input.name ?? 'MIDI');
      input.onmidimessage = (msg) => {
        const data = msg.data;
        if (!this.active || !data || data.length < 3) return;
        const status = data[0] & 0xf0;
        if (status !== 0x90 || data[2] === 0) return;
        const mapped = GM[data[1]] ?? 'any';
        // Hands and single-lane exercises cannot tell hands apart on a kit.
        const lane: Lane = this.mode === 'kit' ? mapped : 'any';
        this.emit({ lane, perf: msg.timeStamp, source: 'midi', velocity: data[2] / 127 });
      };
    });
  }
}

export const input = new InputBus();
