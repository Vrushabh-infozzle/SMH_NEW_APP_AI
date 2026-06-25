import type { CoursesRepository } from '../repositories/courses.repository';

export const getLesson = (repo: CoursesRepository, id: string) => repo.getLesson(id);
