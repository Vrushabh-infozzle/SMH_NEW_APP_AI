import type { CoursesRepository } from '../repositories/courses.repository';

export const completeLesson = (repo: CoursesRepository, id: string) => repo.completeLesson(id);
