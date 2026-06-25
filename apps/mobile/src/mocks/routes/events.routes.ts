import { type Route, path, query } from './types';
import { eventsFixture, workshopsFixture, bookingFixture } from '../fixtures/events.fixtures';

const findEvent = (id: string) => eventsFixture.find((e) => e.id === id);

export const eventsRoutes: Route[] = [
  // Reserve a place — returns the booking acknowledgement.
  {
    method: 'POST',
    pattern: path('/events/:id/book'),
    handle: (ctx) => {
      const event = findEvent(ctx.params.id) ?? eventsFixture[0];
      return { data: bookingFixture(event) };
    },
  },

  // Event detail.
  {
    method: 'GET',
    pattern: path('/events/:id'),
    handle: (ctx) => ({ data: findEvent(ctx.params.id) ?? eventsFixture[0] }),
  },

  // Marketplace list — supports an optional ?type= filter.
  {
    method: 'GET',
    pattern: path('/events'),
    handle: (ctx) => {
      const type = query(ctx.url, 'type');
      const events =
        type && type !== 'All' ? eventsFixture.filter((e) => e.type === type) : eventsFixture;
      return { data: { events } };
    },
  },

  // Live workshops list.
  {
    method: 'GET',
    pattern: path('/workshops'),
    handle: () => ({ data: { workshops: workshopsFixture } }),
  },
];
