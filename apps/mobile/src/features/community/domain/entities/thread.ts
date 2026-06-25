import type { Post } from './post';
import type { Comment } from './comment';

export interface Thread {
  post: Post;
  comments: Comment[];
}
