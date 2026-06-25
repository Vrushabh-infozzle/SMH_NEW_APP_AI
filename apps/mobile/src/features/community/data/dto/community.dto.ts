import { z } from 'zod';

export const AuthorDtoSchema = z.object({
  name: z.string(),
  avatar: z.string(),
});

export const StoryDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatar: z.string(),
  viewed: z.boolean(),
});

export const StoriesDtoSchema = z.object({
  stories: z.array(StoryDtoSchema),
});

export const PostDtoSchema = z.object({
  id: z.string(),
  author: AuthorDtoSchema,
  tag: z.string(),
  time_ago: z.string(),
  text: z.string(),
  image: z.string().nullable().optional(),
  likes: z.number(),
  comments: z.number(),
  liked: z.boolean(),
});

export const FeedDtoSchema = z.object({
  posts: z.array(PostDtoSchema),
});

export const CommentDtoSchema = z.object({
  id: z.string(),
  author: AuthorDtoSchema,
  time_ago: z.string(),
  text: z.string(),
  likes: z.number(),
});

export const ThreadDtoSchema = z.object({
  post: PostDtoSchema,
  comments: z.array(CommentDtoSchema),
});

export type StoryDto = z.infer<typeof StoryDtoSchema>;
export type StoriesDto = z.infer<typeof StoriesDtoSchema>;
export type PostDto = z.infer<typeof PostDtoSchema>;
export type FeedDto = z.infer<typeof FeedDtoSchema>;
export type CommentDto = z.infer<typeof CommentDtoSchema>;
export type ThreadDto = z.infer<typeof ThreadDtoSchema>;
