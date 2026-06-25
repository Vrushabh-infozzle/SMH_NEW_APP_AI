import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { cmsCourses, cmsFindCourse, cmsFindLesson, toCourseDto, toLessonDto, courseId, courseUnlocked } from '../../lib/cms';

async function completedLessonIds(userId: string): Promise<Set<string>> {
  const rows = await prisma.lessonProgress.findMany({ where: { userId, completed: true }, select: { lessonId: true } });
  return new Set(rows.map((r) => r.lessonId));
}

export async function coursesRoutes(app: FastifyInstance) {
  app.get('/courses', { preHandler: requireAuth }, async (req) => {
    const done = await completedLessonIds(req.authUser!.id);
    const membership = req.authUser!.membership;
    const courses = await cmsCourses();
    return { courses: courses.map((c) => toCourseDto(c, done, membership)) };
  });

  app.get('/courses/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const c = await cmsFindCourse(id);
    if (!c) return reply.status(404).send({ message: 'Course not found' });
    const done = await completedLessonIds(req.authUser!.id);
    const membership = req.authUser!.membership;
    // Don't leak lesson video URLs to users who haven't unlocked the course.
    const unlocked = courseUnlocked(c, membership);
    return {
      course: toCourseDto(c, done, membership),
      modules: unlocked
        ? (c.modules ?? []).map((m, i) => ({
            id: `${courseId(c)}-m${i + 1}`,
            title: m.title,
            lessons: (m.lessons ?? []).map((l) => toLessonDto(l, done)),
          }))
        : [],
    };
  });

  app.get('/lessons/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const found = await cmsFindLesson(id);
    if (!found) return reply.status(404).send({ message: 'Lesson not found' });
    if (!courseUnlocked(found.course, req.authUser!.membership))
      return reply.status(403).send({ message: 'Unlock this course to view its lessons' });
    const done = await completedLessonIds(req.authUser!.id);
    return toLessonDto(found.lesson, done);
  });

  // Mark a lesson complete (no coins — courses are progress-only). Progress lives in Postgres.
  app.post('/lessons/:id/complete', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = req.authUser!.id;
    const found = await cmsFindLesson(id);
    if (!found) return reply.status(404).send({ message: 'Lesson not found' });
    if (!courseUnlocked(found.course, req.authUser!.membership))
      return reply.status(403).send({ message: 'Unlock this course to view its lessons' });
    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: id } },
      create: { userId, lessonId: id, completed: true },
      update: { completed: true },
    });
    return { ...toLessonDto(found.lesson, new Set()), completed: true };
  });
}
