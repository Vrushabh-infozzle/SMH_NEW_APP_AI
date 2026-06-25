import { type Route, path } from './types';
import {
  coursesListFixture,
  courseDetailFixture,
  findLesson,
  markLessonComplete,
} from '../fixtures/courses.fixtures';

export const coursesRoutes: Route[] = [
  { method: 'GET', pattern: path('/courses'), handle: () => ({ data: { courses: coursesListFixture() } }) },

  // Course detail — modules + computed progress for the given course id.
  {
    method: 'GET',
    pattern: path('/courses/:id'),
    handle: (ctx) => ({ data: courseDetailFixture(ctx.params.id) }),
  },

  // Mark a lesson complete — flips the in-memory flag, returns the updated lesson.
  {
    method: 'POST',
    pattern: path('/lessons/:id/complete'),
    handle: (ctx) => ({ data: markLessonComplete(ctx.params.id) }),
  },

  // Lesson detail.
  {
    method: 'GET',
    pattern: path('/lessons/:id'),
    handle: (ctx) => ({ data: findLesson(ctx.params.id) }),
  },
];
