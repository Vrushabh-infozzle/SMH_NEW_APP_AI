import type { PostAuthor } from './post';

export interface Comment {
  id: string;
  author: PostAuthor;
  timeAgo: string;
  text: string;
  likes: number;
}
