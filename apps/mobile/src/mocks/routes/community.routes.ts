import { type Route, path } from './types';
import {
  communityStories,
  communityPosts,
  findPost,
  threadFor,
  pushComment,
  toggleLike,
} from '../fixtures/community.fixtures';

export const communityRoutes: Route[] = [
  { method: 'GET', pattern: path('/community/stories'), handle: () => ({ data: { stories: communityStories } }) },
  { method: 'GET', pattern: path('/community/feed'), handle: () => ({ data: { posts: communityPosts } }) },
  {
    method: 'POST',
    pattern: path('/community/posts/:id/like'),
    handle: (ctx) => {
      const post = findPost(ctx.params.id);
      return { data: post ? toggleLike(post) : null };
    },
  },
  {
    method: 'POST',
    pattern: path('/community/posts/:id/comments'),
    handle: (ctx) => {
      const text = ((ctx.body as { text?: string })?.text ?? '').trim();
      return { status: 201, data: pushComment(ctx.params.id, text) };
    },
  },
  {
    method: 'POST',
    pattern: path('/community/posts/:id/report'),
    handle: () => ({ status: 204, data: { ok: true } }),
  },
  {
    method: 'GET',
    pattern: path('/community/posts/:id'),
    handle: (ctx) => ({ data: threadFor(ctx.params.id) }),
  },
];
