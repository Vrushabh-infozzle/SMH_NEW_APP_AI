import { type Route, path, query } from './types';
import {
  categoriesFixture,
  contentDetailFixture,
  contentFixture,
  meditationsFixture,
} from '../fixtures/library.fixtures';

export const libraryRoutes: Route[] = [
  { method: 'GET', pattern: path('/categories'), handle: () => ({ data: categoriesFixture }) },
  {
    method: 'GET',
    pattern: path('/content/:id'),
    handle: (ctx) => ({ data: contentDetailFixture(ctx.params.id) }),
  },
  {
    method: 'GET',
    pattern: path('/content'),
    handle: (ctx) => {
      const category = query(ctx.url, 'category');
      const content = category
        ? contentFixture.filter((c) => c.category === category)
        : contentFixture;
      return { data: { content } };
    },
  },
  { method: 'GET', pattern: path('/meditations'), handle: () => ({ data: { content: meditationsFixture } }) },

  // Complete a session/meditation → reward (F3.6). Mirrors POST /content/:id/complete on the backend.
  {
    method: 'POST',
    pattern: path('/content/:id/complete'),
    handle: (ctx) => {
      const item = contentFixture.find((c) => c.id === ctx.params.id);
      const title = item?.title ?? 'your session';
      return {
        data: {
          session_id: `sess_${ctx.params.id}`,
          coins_earned: 20,
          balance: 1260,
          eyebrow: 'DAILY PRACTICE',
          title: 'Session complete',
          message: `You finished “${title}.” The work compounds.`,
        },
      };
    },
  },
];
