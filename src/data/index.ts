import type { Lesson, Unit } from '../types/curriculum';
import { unit0 } from './unit0';
import { unit1 } from './unit1';
import { unit2 } from './unit2';
import { unit3 } from './unit3';
import { unit4 } from './unit4';
import { REFERENCE_DATA } from './reference';

export const UNITS: Unit[] = [unit0, unit1, unit2, unit3, unit4];

export { unit0, unit1, unit2, unit3, unit4, REFERENCE_DATA };

export function findLessonById(
  lessonId: string
): { unit: Unit; lesson: Lesson } | undefined {
  for (const unit of UNITS) {
    const lesson = unit.lessons.find((l) => l.id === lessonId);
    if (lesson) {
      return { unit, lesson };
    }
  }
  return undefined;
}
