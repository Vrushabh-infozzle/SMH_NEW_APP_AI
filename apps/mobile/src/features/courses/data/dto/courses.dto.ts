import { z } from 'zod';

export const LessonDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  duration_label: z.string(),
  video_url: z.string(),
  completed: z.boolean(),
});

export const ModuleDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  lessons: z.array(LessonDtoSchema),
});

export const CourseDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  instructor: z.string(),
  cover: z.string(),
  lesson_count: z.number(),
  duration_label: z.string(),
  progress: z.number(),
  description: z.string(),
  // Access / catalog — optional with defaults so the mock (which omits them) still parses.
  access_type: z.enum(['free', 'membership', 'purchase']).default('membership'),
  price: z.string().default(''),
  locked: z.boolean().default(false),
  locked_message: z.string().default(''),
});

export const CourseListDtoSchema = z.object({
  courses: z.array(CourseDtoSchema),
});

export const CourseDetailDtoSchema = z.object({
  course: CourseDtoSchema,
  modules: z.array(ModuleDtoSchema),
});

export type LessonDto = z.infer<typeof LessonDtoSchema>;
export type ModuleDto = z.infer<typeof ModuleDtoSchema>;
export type CourseDto = z.infer<typeof CourseDtoSchema>;
export type CourseListDto = z.infer<typeof CourseListDtoSchema>;
export type CourseDetailDto = z.infer<typeof CourseDetailDtoSchema>;
