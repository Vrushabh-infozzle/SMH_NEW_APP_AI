import { type Route, path } from './types';
import { challengeFixture, challengeDayFixture } from '../fixtures/challenges.fixtures';

export const challengesRoutes: Route[] = [
  {
    method: 'POST',
    pattern: path('/challenges/active/days/:day/complete'),
    handle: (ctx) => {
      const day = Number(ctx.params.day);
      const entry = challengeFixture.days.find((d) => d.day === day);
      if (entry) entry.done = true;
      challengeFixture.current_day = challengeFixture.days.filter((d) => d.done).length;
      return { data: challengeFixture };
    },
  },
  {
    method: 'GET',
    pattern: path('/challenges/active/days/:day'),
    handle: (ctx) => ({ data: challengeDayFixture(Number(ctx.params.day)) }),
  },
  {
    method: 'GET',
    pattern: path('/challenges/active'),
    handle: () => ({ data: challengeFixture }),
  },
];
