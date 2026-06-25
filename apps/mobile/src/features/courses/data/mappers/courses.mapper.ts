import type {
  CourseDto,
  CourseDetailDto,
  LessonDto,
  ModuleDto,
} from '../dto/courses.dto';
import type { Course } from '../../domain/entities/course';
import type { CourseModule } from '../../domain/entities/module';
import type { Lesson } from '../../domain/entities/lesson';
import type { CourseDetail } from '../../domain/repositories/courses.repository';

export const toLesson = (d: LessonDto): Lesson => ({
  id: d.id,
  title: d.title,
  durationLabel: d.duration_label,
  videoUrl: d.video_url,
  completed: d.completed,
});

export const toModule = (d: ModuleDto): CourseModule => ({
  id: d.id,
  title: d.title,
  lessons: d.lessons.map(toLesson),
});

export const toCourse = (d: CourseDto): Course => ({
  id: d.id,
  title: d.title,
  instructor: d.instructor,
  cover: d.cover,
  lessonCount: d.lesson_count,
  durationLabel: d.duration_label,
  progress: d.progress,
  description: d.description,
  accessType: d.access_type,
  price: d.price,
  locked: d.locked,
  lockedMessage: d.locked_message,
});

export const toCourseDetail = (d: CourseDetailDto): CourseDetail => ({
  course: toCourse(d.course),
  modules: d.modules.map(toModule),
});
