import type { AppResult } from '@/core/errors/app-error';
import type { Course } from '../entities/course';
import type { CourseModule } from '../entities/module';
import type { Lesson } from '../entities/lesson';

/** A course with its full module/lesson tree, returned by getCourse. */
export interface CourseDetail {
  course: Course;
  modules: CourseModule[];
}

export interface CoursesRepository {
  listCourses(): Promise<AppResult<Course[]>>;
  getCourse(id: string): Promise<AppResult<CourseDetail>>;
  getLesson(id: string): Promise<AppResult<Lesson>>;
  completeLesson(id: string): Promise<AppResult<Lesson>>;
}
