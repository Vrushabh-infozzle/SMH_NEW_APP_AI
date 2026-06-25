import { httpClient } from '@/core/http/client';
import {
  CourseListDtoSchema,
  CourseDetailDtoSchema,
  LessonDtoSchema,
  type CourseDto,
  type CourseDetailDto,
  type LessonDto,
} from '../dto/courses.dto';

export class CoursesRemoteDataSource {
  async listCourses(): Promise<CourseDto[]> {
    const res = await httpClient.get('/courses');
    return CourseListDtoSchema.parse(res.data).courses;
  }

  async getCourse(id: string): Promise<CourseDetailDto> {
    const res = await httpClient.get(`/courses/${id}`);
    return CourseDetailDtoSchema.parse(res.data);
  }

  async getLesson(id: string): Promise<LessonDto> {
    const res = await httpClient.get(`/lessons/${id}`);
    return LessonDtoSchema.parse(res.data);
  }

  async completeLesson(id: string): Promise<LessonDto> {
    const res = await httpClient.post(`/lessons/${id}/complete`);
    return LessonDtoSchema.parse(res.data);
  }
}
