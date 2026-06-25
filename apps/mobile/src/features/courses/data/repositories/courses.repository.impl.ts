import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type {
  CourseDetail,
  CoursesRepository,
} from '../../domain/repositories/courses.repository';
import type { Course } from '../../domain/entities/course';
import type { Lesson } from '../../domain/entities/lesson';
import { CoursesRemoteDataSource } from '../datasources/courses.remote';
import { toCourse, toCourseDetail, toLesson } from '../mappers/courses.mapper';

export class CoursesRepositoryImpl implements CoursesRepository {
  constructor(private readonly remote: CoursesRemoteDataSource) {}

  async listCourses(): Promise<AppResult<Course[]>> {
    try {
      return ok((await this.remote.listCourses()).map(toCourse));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getCourse(id: string): Promise<AppResult<CourseDetail>> {
    try {
      return ok(toCourseDetail(await this.remote.getCourse(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getLesson(id: string): Promise<AppResult<Lesson>> {
    try {
      return ok(toLesson(await this.remote.getLesson(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async completeLesson(id: string): Promise<AppResult<Lesson>> {
    try {
      return ok(toLesson(await this.remote.completeLesson(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
