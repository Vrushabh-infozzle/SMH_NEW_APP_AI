import type { CoursesRepository } from '../repositories/courses.repository';

export const getCourse = (repo: CoursesRepository, id: string) => repo.getCourse(id);
