import { type Route, path } from './types';
import { blogFixture } from '../fixtures/blog.fixtures';

const findPost = (id: string) => blogFixture.find((p) => p.id === id);

export const blogRoutes: Route[] = [
  // Article detail — full post with body paragraphs.
  {
    method: 'GET',
    pattern: path('/blog/:id'),
    handle: (ctx) => ({ data: findPost(ctx.params.id) ?? blogFixture[0] }),
  },

  // Magazine feed.
  {
    method: 'GET',
    pattern: path('/blog'),
    handle: () => ({ data: { posts: blogFixture } }),
  },
];
