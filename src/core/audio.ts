import {
  INST_INFO,
  beatsPerBar,
  isCompound,
  stepsPerBar,
  totalSteps,
  type Hit,
  type Inst,
  type Pattern,
} from './pattern';

export type ClickSound = 'click' | 'wood' | 'bell';

type SampleId =
  | 'kick'
  | 'snare'
  | 'hihat'
  | 'hihatOpen'
  | 'ride'
  | 'rideBell'
  | 'crash'
  | 'tomHigh'
  | 'tomMid'
  | 'tomFloor'
  | 'hihatFoot';

const FILES: Record<SampleId, { files: string[]; gain: number }> = {
  kick: { files: ['kick-1.wav', 'kick-2.wav'], gain: 1 },
  snare: { files: ['snare-1.wav', 'snare-2.wav'], gain: 0.85 },
  hihat: { files: ['hihat-1.wav', 'hihat-2.wav'], gain: 0.5 },
  hihatOpen: { files: ['hihat-open-1.wav'], gain: 0.45 },
  ride: { files: ['ride-1.wav'], gain: 0.5 },
  rideBell: { files: ['ride-bell-1.wav'], gain: 0.5 },
  crash: { files: ['crash-1.wav'], gain: 0.45 },
  tomHigh: { files: ['tom-high-1.wav'], gain: 0.75 },
  tomMid: { files: ['tom-mid-1.wav'], gain: 0.75 },
  tomFloor: { files: ['tom-floor-1.wav'], gain: 0.8 },
  // The kit has no pedal sample: a soft, darker, clipped closed hi-hat stands in.
  hihatFoot: { files: [], gain: 0.45 },
};

const VELOCITY: Record<Exclude<Hit, 0>, number> = { 1: 0.72, 2: 1, 3: 0.25 };

export type PlayOptions = {
  pattern: Pattern;
  bpm: number;
  /** Passes to play; Infinity loops until stopped. */
  passes: number;
  countIn: boolean;
  metronome: boolean;
  /** Click every step instead of every beat. */
  metroSubdivide?: boolean;
  /** Play the pattern itself. Off in tests where the student plays alone. */
  guide: boolean;
  /** Raise the tempo every `every` passes by `step` BPM, up to `max`. */
  ramp?: { every: number; step: number; max: number } | null;
  /** Click for `on` bars, then stay silent for `off` bars. */
  gap?: { on: number; off: number } | null;
};

export type PassInfo = { pass: number; start: number; bpm: number; stepDur: number };

export type Frame =
  | { phase: 'countin'; beatsLeft: number; bpm: number }
  | { phase: 'play'; pass: number; step: number; bpm: number; time: number };

type Listener = {
  onFrame?: (frame: Frame) => void;
  onPass?: (info: PassInfo) => void;
  /** `completed` is true when every pass played, false when stopped early. */
  onEnd?: (completed: boolean) => void;
};

type Queued = { time: number; frame: Frame };

export class Engine {
  ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private kitBus: GainNode | null = null;
  private clickBus: GainNode | null = null;
  private buffers = new Map<SampleId, AudioBuffer[]>();
  private robin = new Map<SampleId, number>();
  private openHat: GainNode | null = null;
  private loading: Promise<void> | null = null;
  private transport: Transport | null = null;
  clickSound: ClickSound = 'click';
  ready = false;

  context(): AudioContext {
    if (!this.ctx) {
      const Ctx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      // iOS mutes Web Audio with the ring switch unless the session is "playback".
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'playback';
      this.ctx = new Ctx({ latencyHint: 'interactive' });
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.kitBus = this.ctx.createGain();
      this.kitBus.connect(this.master);
      this.clickBus = this.ctx.createGain();
      this.clickBus.connect(this.master);
      this.setVolumes(this.volumes.master, this.volumes.kit, this.volumes.click);
    }
    return this.ctx;
  }

  private volumes = { master: 0.9, kit: 1, click: 0.8 };

  setVolumes(master: number, kit: number, click: number) {
    this.volumes = { master, kit, click };
    if (!this.master || !this.kitBus || !this.clickBus) return;
    this.master.gain.value = master;
    this.kitBus.gain.value = kit;
    this.clickBus.gain.value = click;
  }

  /** Create the audio context and load samples. Call from a user gesture. */
  async ensure(): Promise<void> {
    const ctx = this.context();
    if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined);
    if (!this.loading) {
      const base = `${import.meta.env.BASE_URL}audio/`;
      this.loading = Promise.all(
        (Object.keys(FILES) as SampleId[]).map(async (id) => {
          const list: AudioBuffer[] = [];
          for (const file of FILES[id].files) {
            const res = await fetch(base + file);
            if (!res.ok) throw new Error(`Missing ${file}`);
            list.push(await ctx.decodeAudioData(await res.arrayBuffer()));
          }
          this.buffers.set(id, list);
        }),
      ).then(() => {
        this.ready = true;
      });
      this.loading.catch(() => {
        this.loading = null;
      });
    }
    return this.loading;
  }

  /** Context time at which the audio being output right now was scheduled. */
  heardAt(perfTime = performance.now()): number {
    const ctx = this.context();
    const ts = ctx.getOutputTimestamp?.();
    if (ts && ts.contextTime && ts.performanceTime) {
      return ts.contextTime + (perfTime - ts.performanceTime) / 1000;
    }
    const latency = (ctx as AudioContext & { outputLatency?: number }).outputLatency ?? ctx.baseLatency ?? 0;
    return ctx.currentTime - latency - (performance.now() - perfTime) / 1000;
  }

  playInst(inst: Inst, time: number, hit: Exclude<Hit, 0> = 1, out?: AudioNode) {
    const info = INST_INFO[inst];
    this.sample(info.sample as SampleId, time, VELOCITY[hit], inst, out);
  }

  /** A gate in front of a bus, so a transport can silence what it already scheduled. */
  gate(bus: 'kit' | 'click'): GainNode {
    const ctx = this.context();
    const g = ctx.createGain();
    g.connect(bus === 'kit' ? this.kitBus! : this.clickBus!);
    return g;
  }

  private sample(id: SampleId, time: number, velocity: number, inst?: Inst, out?: AudioNode) {
    const ctx = this.ctx;
    const set = this.buffers.get(id === 'hihatFoot' ? 'hihat' : id);
    if (!ctx || !set || !this.kitBus) return;
    const t = Math.max(time, ctx.currentTime);
    const i = this.robin.get(id) ?? 0;
    this.robin.set(id, (i + 1) % set.length);
    const src = ctx.createBufferSource();
    src.buffer = set[i];
    const gain = ctx.createGain();
    gain.gain.value = FILES[id].gain * velocity;
    if (id === 'hihatFoot') {
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 4200;
      src.playbackRate.value = 0.82;
      gain.gain.setValueAtTime(FILES[id].gain * velocity, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      src.connect(tone).connect(gain).connect(out ?? this.kitBus);
    } else {
      src.connect(gain).connect(out ?? this.kitBus);
    }
    if ((inst === 'hh' || inst === 'hf') && this.openHat) {
      this.openHat.gain.setTargetAtTime(0, t, 0.015);
      this.openHat = null;
    }
    if (inst === 'hho') this.openHat = gain;
    src.start(t);
    if (id === 'hihatFoot') src.stop(t + 0.15);
    src.onended = () => gain.disconnect();
  }

  click(time: number, level: 0 | 1 | 2, out?: AudioNode) {
    const ctx = this.ctx;
    if (!ctx || !this.clickBus) return;
    const t = Math.max(time, ctx.currentTime);
    if (this.clickSound === 'bell') {
      const set = this.buffers.get('rideBell');
      if (set) {
        const src = ctx.createBufferSource();
        src.buffer = set[0];
        const g = ctx.createGain();
        g.gain.value = [0.25, 0.45, 0.7][level];
        src.playbackRate.value = level === 2 ? 1.12 : 1;
        src.connect(g).connect(out ?? this.clickBus);
        src.start(t);
        src.onended = () => g.disconnect();
        return;
      }
    }
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const wood = this.clickSound === 'wood';
    osc.type = wood ? 'sine' : 'square';
    const freq = wood ? [700, 900, 1250][level] : [1100, 1500, 2100][level];
    osc.frequency.setValueAtTime(freq, t);
    const peak = [0.12, 0.25, 0.35][level];
    const length = wood ? 0.07 : 0.035;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(env).connect(out ?? this.clickBus);
    osc.start(t);
    osc.stop(t + length + 0.02);
    osc.onended = () => env.disconnect();
  }

  play(options: PlayOptions, listener: Listener): Transport {
    this.stop();
    this.context();
    this.transport = new Transport(this, options, listener);
    return this.transport;
  }

  stop() {
    this.transport?.stop();
    this.transport = null;
  }

  /** Change the tempo of what is playing, from the next step on. */
  setBpm(bpm: number) {
    this.transport?.setBpm(bpm);
  }

  get playing() {
    return !!this.transport?.running;
  }
}

export class Transport {
  running = true;
  private timer = 0;
  private raf = 0;
  private queue: Queued[] = [];
  private nextTime: number;
  private step = 0;
  private pass = 0;
  private bpm: number;
  private countInLeft: number;
  private countInSteps: number;
  private countInDur: number;
  private bar = 0;
  private kitGate: GainNode;
  private clickGate: GainNode;

  constructor(
    private engine: Engine,
    private o: PlayOptions,
    private listener: Listener,
  ) {
    const ctx = engine.ctx as AudioContext;
    this.kitGate = engine.gate('kit');
    this.clickGate = engine.gate('click');
    this.bpm = o.bpm;
    const beats = beatsPerBar(o.pattern.sig);
    const compound = isCompound(o.pattern.sig);
    this.countInSteps = o.countIn ? (compound ? beats * 3 : beats) : 0;
    this.countInDur = compound ? 60 / this.bpm / 3 : 60 / this.bpm;
    this.countInLeft = this.countInSteps;
    this.nextTime = ctx.currentTime + 0.12;
    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 25);
    this.raf = requestAnimationFrame(this.frame);
  }

  setBpm(bpm: number) {
    this.bpm = bpm;
  }

  stop(completed = false) {
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    if (!completed) {
      // Silence strokes already queued in the look-ahead window.
      const ctx = this.engine.ctx!;
      for (const g of [this.kitGate, this.clickGate]) g.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
    }
    const gates = [this.kitGate, this.clickGate];
    window.setTimeout(() => gates.forEach((g) => g.disconnect()), completed ? 3000 : 200);
    this.listener.onEnd?.(completed);
  }

  /** Queue every stroke and click that falls inside the look-ahead window. */
  private schedule = () => {
    const ctx = this.engine.ctx;
    if (!ctx || !this.running) return;
    const horizon = ctx.currentTime + 0.12;
    const p = this.o.pattern;
    const n = totalSteps(p);
    const perBar = stepsPerBar(p);
    const compound = isCompound(p.sig);

    while (this.nextTime < horizon) {
      if (this.countInLeft > 0) {
        const i = this.countInSteps - this.countInLeft;
        const perBeat = compound ? 3 : 1;
        const onBeat = i % perBeat === 0;
        this.engine.click(this.nextTime, i === 0 ? 2 : onBeat ? 1 : 0, this.clickGate);
        if (onBeat) {
          const beatsLeft = (this.countInSteps - i) / perBeat;
          this.queue.push({ time: this.nextTime, frame: { phase: 'countin', beatsLeft, bpm: this.bpm } });
        }
        this.nextTime += this.countInDur;
        this.countInLeft -= 1;
        continue;
      }

      if (this.step === 0) {
        if (this.pass >= this.o.passes) {
          // Let the last notes ring, then end.
          const endAt = this.nextTime;
          this.queue.push({ time: endAt, frame: { phase: 'play', pass: -1, step: -1, bpm: this.bpm, time: endAt } });
          clearInterval(this.timer);
          this.timer = 0;
          return;
        }
        const ramp = this.o.ramp;
        if (ramp && this.pass > 0 && this.pass % ramp.every === 0) {
          this.bpm = Math.min(ramp.max, this.bpm + ramp.step);
        }
        this.listener.onPass?.({
          pass: this.pass,
          start: this.nextTime,
          bpm: this.bpm,
          stepDur: 60 / this.bpm / p.sub,
        });
      }

      const t = this.nextTime;
      const s = this.step;
      if (this.o.guide) {
        for (const track of p.tracks) {
          const hit = track.hits[s];
          if (hit) this.engine.playInst(track.inst, t, hit, this.kitGate);
        }
      }
      if (this.o.metronome) {
        const inBar = s % perBar;
        const gap = this.o.gap;
        const silent = gap ? this.bar % (gap.on + gap.off) >= gap.on : false;
        if (!silent) {
          if (inBar === 0) this.engine.click(t, 2, this.clickGate);
          else if (inBar % p.sub === 0) this.engine.click(t, 1, this.clickGate);
          else if (this.o.metroSubdivide) this.engine.click(t, 0, this.clickGate);
        }
      }
      this.queue.push({ time: t, frame: { phase: 'play', pass: this.pass, step: s, bpm: this.bpm, time: t } });
      this.nextTime += 60 / this.bpm / p.sub;
      this.step += 1;
      if (this.step % perBar === 0) this.bar += 1;
      if (this.step >= n) {
        this.step = 0;
        this.pass += 1;
      }
    }
  };

  private frame = () => {
    if (!this.running) return;
    const heard = this.engine.heardAt();
    let latest: Frame | null = null;
    while (this.queue.length && this.queue[0].time <= heard) {
      latest = this.queue.shift()!.frame;
    }
    if (latest) {
      if (latest.phase === 'play' && latest.step < 0) {
        // Give the final stroke a moment before ending.
        window.setTimeout(() => this.stop(true), 250);
        this.queue = [];
        return;
      }
      this.listener.onFrame?.(latest);
    }
    this.raf = requestAnimationFrame(this.frame);
  };
}

export const engine = new Engine();
