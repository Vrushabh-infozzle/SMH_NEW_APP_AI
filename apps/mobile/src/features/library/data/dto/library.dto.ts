import { z } from 'zod';

export const CategoryDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  icon: z.string(),
  image: z.string(),
  count: z.number(),
});

export const CategoriesDtoSchema = z.object({
  categories: z.array(CategoryDtoSchema),
});

export const ContentItemDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  kicker: z.string(),
  duration: z.string(),
  image: z.string(),
  category: z.string(),
  // optional w/ defaults so older payloads / the mock still parse
  poster_image_medium: z.string().default(''),
  like_count: z.number().default(0),
  liked: z.boolean().default(false),
  unlocked: z.boolean().default(true),
  video_url: z.string().default(''),
});

export const ContentListDtoSchema = z.object({
  content: z.array(ContentItemDtoSchema),
});

export const MovementDtoSchema = z.object({
  index: z.number(),
  title: z.string(),
  timestamp: z.string(),
});

export const ContentDetailDtoSchema = ContentItemDtoSchema.extend({
  description: z.string(),
  movements: z.array(MovementDtoSchema),
  author: z.string(),
  audio_url: z.string(),
});

export type CategoryDto = z.infer<typeof CategoryDtoSchema>;
export type CategoriesDto = z.infer<typeof CategoriesDtoSchema>;
export type ContentItemDto = z.infer<typeof ContentItemDtoSchema>;
export type ContentListDto = z.infer<typeof ContentListDtoSchema>;
export type MovementDto = z.infer<typeof MovementDtoSchema>;
export type ContentDetailDto = z.infer<typeof ContentDetailDtoSchema>;
