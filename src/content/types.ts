import type { InputMode, Inst, SigId, Sub } from '../core/pattern';

/** A string in every supported language. Simple **bold** markup is allowed. */
export type L10n = { en: string; pt: string };

/**
 * A pattern written as text, one string per instrument.
 * Each non-space, non-`|` character is one step:
 *   `.` or `-` rest, `x` hit, `X` accent, `g` ghost note.
 * Sticking strings use `R`, `L` and `.`.
 * Every track and the sticking string must have the same number of steps:
 * bars × beats per bar × sub.
 */
export type PatternSpec = {
  sig?: SigId; // default '4/4'
  sub: Sub; // steps per beat
  bpm: number; // suggested practice tempo, in beats per minute
  input?: InputMode; // default: 'hands' when stick is set, 'kit' when several tracks, else 'one'
  counts?: boolean; // print counting syllables under the staff (default false)
  tracks: Partial<Record<Inst, string>>;
  stick?: string;
};

export type ExerciseDef = PatternSpec & {
  id: string; // unique inside its lesson, kebab-case
  title: L10n;
  info: L10n; // one or two short sentences: what to do and what to listen for
  goal?: number; // target tempo for full stars; default = bpm
};

export type Block =
  | { p: L10n }
  | { tip: L10n }
  | { list: L10n[] }
  | { demo: PatternSpec; caption: L10n }
  | { widget: 'kit' | 'counting' | 'values' };

export type Quiz = 'kit' | 'ear';

export type Lesson = {
  id: string; // kebab-case, globally unique
  icon: SpriteName;
  title: L10n;
  summary: L10n; // one line for the map card
  body: Block[];
  exercises: ExerciseDef[];
  quiz?: Quiz; // adds a quiz section after the exercises
};

export type World = {
  id: string;
  level: L10n; // e.g. "Absolute beginner"
  title: L10n;
  blurb: L10n;
  color: string; // CSS colour for the world banner
  sprite: SpriteName;
  lessons: Lesson[];
};

export type SpriteName =
  | 'drum'
  | 'sticks'
  | 'metronome'
  | 'note'
  | 'kick'
  | 'hihat'
  | 'cymbal'
  | 'star'
  | 'tom'
  | 'mountain'
  | 'tree'
  | 'house'
  | 'flag'
  | 'heart'
  | 'ear'
  | 'trophy';
