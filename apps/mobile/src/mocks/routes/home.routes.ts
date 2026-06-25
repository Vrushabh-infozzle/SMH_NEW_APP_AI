import { type Route, path } from './types';
import { homeFeedFixture } from '../fixtures/home.fixtures';

export const homeRoutes: Route[] = [
  { method: 'GET', pattern: path('/home/feed'), handle: () => ({ data: homeFeedFixture }) },
];
