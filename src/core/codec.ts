import {
  INSTS,
  SIGS,
  SUBS,
  normalizePattern,
  subsFor,
  totalSteps,
  type Hand,
  type Hit,
  type InputMode,
  type Pattern,
  type Track,
} from './pattern';

/** A pattern plus the words a teacher attaches to it. */
export type Sheet = { pattern: Pattern; title: string; info: string };

export const TITLE_BYTES = 80;
export const INFO_BYTES = 255;
const VERSION = 1;
const INPUTS: InputMode[] = ['one', 'hands', 'kit'];

class BitWriter {
  private bytes: number[] = [];
  private bit = 0;
  write(value: number, bits: number) {
    for (let i = bits - 1; i >= 0; i -= 1) {
      if (this.bit % 8 === 0) this.bytes.push(0);
      if ((value >> i) & 1) this.bytes[this.bytes.length - 1] |= 1 << (7 - (this.bit % 8));
      this.bit += 1;
    }
  }
  bytesOut() {
    return Uint8Array.from(this.bytes);
  }
}

class BitReader {
  private bit = 0;
  constructor(private bytes: Uint8Array) {}
  read(bits: number) {
    let value = 0;
    for (let i = 0; i < bits; i += 1) {
      const byte = this.bytes[this.bit >> 3];
      if (byte === undefined) throw new Error('Code is too short');
      value = (value << 1) | ((byte >> (7 - (this.bit & 7))) & 1);
      this.bit += 1;
    }
    return value;
  }
}

/** Cut a string so its UTF-8 form fits in `max` bytes, without splitting a character. */
export function fitBytes(text: string, max: number): Uint8Array {
  const enc = new TextEncoder();
  let out = '';
  for (const ch of text) {
    if (enc.encode(out + ch).length > max) break;
    out += ch;
  }
  return enc.encode(out);
}

export function packSheet(sheet: Sheet): Uint8Array {
  const p = sheet.pattern;
  const w = new BitWriter();
  w.write(VERSION, 4);
  w.write(SIGS.indexOf(p.sig), 3);
  w.write(SUBS.indexOf(p.sub), 3);
  w.write(p.bars - 1, 4);
  w.write(p.bpm - 30, 8);
  w.write(INPUTS.indexOf(p.input), 2);
  w.write(p.counts ? 1 : 0, 1);
  w.write(p.sticking ? 1 : 0, 1);
  const tracks = p.tracks.slice(0, INSTS.length);
  w.write(tracks.length - 1, 4);
  const n = totalSteps(p);
  for (const t of tracks) {
    w.write(INSTS.indexOf(t.inst), 4);
    for (let i = 0; i < n; i += 1) {
      const v = t.hits[i] ?? 0;
      if (!v) {
        w.write(0, 1);
      } else if (v === 1) {
        w.write(0b10, 2);
      } else {
        w.write(0b11, 2);
        w.write(v === 2 ? 0 : 1, 1);
      }
    }
  }
  if (p.sticking) {
    for (let i = 0; i < n; i += 1) {
      if (!tracks.some((t) => t.hits[i])) continue;
      const hand = p.sticking[i];
      if (!hand) w.write(0, 1);
      else {
        w.write(1, 1);
        w.write(hand === 1 ? 0 : 1, 1);
      }
    }
  }
  const title = fitBytes(sheet.title.trim(), TITLE_BYTES);
  const info = fitBytes(sheet.info.trim(), INFO_BYTES);
  w.write(title.length, 7);
  title.forEach((b) => w.write(b, 8));
  w.write(info.length, 8);
  info.forEach((b) => w.write(b, 8));
  return w.bytesOut();
}

export function unpackSheet(bytes: Uint8Array): Sheet {
  const r = new BitReader(bytes);
  if (r.read(4) !== VERSION) throw new Error('Unknown code version');
  const sig = SIGS[r.read(3)];
  const sub = SUBS[r.read(3)];
  if (!sig || !sub || !subsFor(sig).includes(sub)) throw new Error('Bad metre');
  const bars = r.read(4) + 1;
  const bpm = r.read(8) + 30;
  const input = INPUTS[r.read(2)] ?? 'one';
  const counts = r.read(1) === 1;
  const hasSticking = r.read(1) === 1;
  const count = r.read(4) + 1;
  const n = totalSteps({ sig, sub, bars });
  const tracks: Track[] = [];
  for (let k = 0; k < count; k += 1) {
    const inst = INSTS[r.read(4)];
    if (!inst) throw new Error('Bad instrument');
    const hits: Hit[] = [];
    for (let i = 0; i < n; i += 1) {
      if (!r.read(1)) hits.push(0);
      else if (!r.read(1)) hits.push(1);
      else hits.push(r.read(1) ? 3 : 2);
    }
    tracks.push({ inst, hits });
  }
  let sticking: Hand[] | null = null;
  if (hasSticking) {
    sticking = [];
    for (let i = 0; i < n; i += 1) {
      if (!tracks.some((t) => t.hits[i])) {
        sticking.push(0);
        continue;
      }
      sticking.push(r.read(1) ? (r.read(1) ? 2 : 1) : 0);
    }
  }
  const dec = new TextDecoder('utf-8', { fatal: false });
  const titleLen = r.read(7);
  const title = dec.decode(Uint8Array.from({ length: titleLen }, () => r.read(8)));
  const infoLen = r.read(8);
  const info = dec.decode(Uint8Array.from({ length: infoLen }, () => r.read(8)));
  const pattern = normalizePattern({ sig, sub, bars, bpm, tracks, sticking, input, counts });
  if (!pattern) throw new Error('Bad pattern');
  return { pattern, title: cleanText(title, 120), info: cleanText(info, 400) };
}

/** Drop control characters from text that came from a link. */
export function cleanText(text: string, max: number) {
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, max);
}

export function toBase64Url(bytes: Uint8Array) {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(text: string) {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('Bad characters in code');
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const MAX_CODE = 4000;
const MAX_INFLATED = 4096;

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream, limit = Infinity) {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(stream).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new Error('Code expands too much');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

const canCompress = () => typeof CompressionStream !== 'undefined';

/**
 * Short share code: `a` + base64url of the packed bits, or `z` + base64url of
 * the same bits deflated, whichever is shorter.
 */
export async function encodeSheet(sheet: Sheet): Promise<string> {
  const raw = packSheet(sheet);
  let best = `a${toBase64Url(raw)}`;
  if (canCompress()) {
    try {
      const z = await pipe(raw, new CompressionStream('deflate-raw'));
      const zipped = `z${toBase64Url(z)}`;
      if (zipped.length < best.length) best = zipped;
    } catch {
      // keep the raw form
    }
  }
  return best;
}

export async function decodeSheet(code: string): Promise<Sheet> {
  if (!code || code.length > MAX_CODE) throw new Error('Bad code length');
  const kind = code[0];
  const body = fromBase64Url(code.slice(1));
  if (kind === 'a') return unpackSheet(body);
  if (kind === 'z') {
    if (typeof DecompressionStream === 'undefined') throw new Error('Browser cannot open compressed codes');
    return unpackSheet(await pipe(body, new DecompressionStream('deflate-raw'), MAX_INFLATED));
  }
  throw new Error('Unknown code kind');
}
