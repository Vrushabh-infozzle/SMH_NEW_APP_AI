import type { CoursesRepository } from '../repositories/courses.repository';

export const listCourses = (repo: CoursesRepository) => repo.listCourses();
