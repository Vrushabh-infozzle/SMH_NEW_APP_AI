import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import {
  coursesListFixture,
  courseDetailFixture,
  courseHasMeta,
  findLesson,
  markLessonComplete,
} from '../fixtures/courses.fixtures';

const base = env.apiUrl;

export const coursesHandlers = [
  http.get(`${base}/courses`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ courses: [] });
    return HttpResponse.json({ courses: coursesListFixture() });
  }),

  http.get(`${base}/courses/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const id = String(params.id);
    if (!courseHasMeta(id))
      return HttpResponse.json({ message: 'Course not found' }, { status: 404 });
    return HttpResponse.json(courseDetailFixture(id));
  }),

  http.get(`${base}/lessons/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const id = String(params.id);
    const lesson = findLesson(id);
    if (!lesson) return HttpResponse.json({ message: 'Lesson not found' }, { status: 404 });
    return HttpResponse.json(lesson);
  }),

  http.post(`${base}/lessons/:id/complete`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not save your progress.' }, { status: 500 });
    const id = String(params.id);
    const lesson = markLessonComplete(id);
    if (!lesson) return HttpResponse.json({ message: 'Lesson not found' }, { status: 404 });
    return HttpResponse.json(lesson);
  }),
];
