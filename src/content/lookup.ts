import { parseSpec, type Pattern } from '../core/pattern';
import { starsOf } from '../core/storage';
import { WORLDS } from './index';
import type { ExerciseDef, Lesson, PatternSpec, World } from './types';

export { WORLDS };

const cache = new WeakMap<PatternSpec, Pattern>();

export function patternOf(spec: PatternSpec): Pattern {
  let p = cache.get(spec);
  if (!p) {
    p = parseSpec(spec);
    cache.set(spec, p);
  }
  return p;
}

export const allLessons = (): { world: World; lesson: Lesson; index: number }[] => {
  const out: { world: World; lesson: Lesson; index: number }[] = [];
  let index = 0;
  for (const world of WORLDS) for (const lesson of world.lessons) out.push({ world, lesson, index: index++ });
  return out;
};

export function findLesson(id: string) {
  return allLessons().find((x) => x.lesson.id === id) ?? null;
}

export const exKey = (lesson: Lesson, ex: ExerciseDef) => `${lesson.id}/${ex.id}`;

export function lessonStars(lesson: Lesson) {
  const earned = lesson.exercises.reduce((sum, ex) => sum + starsOf(exKey(lesson, ex)), 0);
  return { earned, total: lesson.exercises.length * 3 };
}

export function worldStars(world: World) {
  return world.lessons.reduce(
    (acc, l) => {
      const s = lessonStars(l);
      return { earned: acc.earned + s.earned, total: acc.total + s.total };
    },
    { earned: 0, total: 0 },
  );
}

/** The first lesson that still has an exercise without a star. */
export function nextLesson(): Lesson {
  const list = allLessons();
  return (
    list.find(({ lesson }) => lesson.exercises.some((ex) => starsOf(exKey(lesson, ex)) === 0))?.lesson ??
    list[list.length - 1].lesson
  );
}

export const lessonNumber = (id: string) => (findLesson(id)?.index ?? 0) + 1;
