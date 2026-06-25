import { z } from 'zod';

export const BlogAuthorDtoSchema = z.object({
  name: z.string(),
  role: z.string(),
  avatar: z.string(),
});

export const BlogPostDtoSchema = z.object({
  id: z.string(),
  image: z.string(),
  title: z.string(),
  category: z.string(),
  read_time: z.string(),
  excerpt: z.string(),
  author: BlogAuthorDtoSchema,
  body: z.array(z.string()),
  featured: z.boolean().optional(),
});

export const BlogPostListDtoSchema = z.object({
  posts: z.array(BlogPostDtoSchema),
});

export type BlogAuthorDto = z.infer<typeof BlogAuthorDtoSchema>;
export type BlogPostDto = z.infer<typeof BlogPostDtoSchema>;
export type BlogPostListDto = z.infer<typeof BlogPostListDtoSchema>;
