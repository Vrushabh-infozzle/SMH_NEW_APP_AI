import { type Route, path } from './types';
import { plansFixture } from '../fixtures/subscription.fixtures';

export const subscriptionRoutes: Route[] = [
  { method: 'GET', pattern: path('/plans'), handle: () => ({ data: plansFixture }) },
];
