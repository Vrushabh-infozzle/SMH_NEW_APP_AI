import { type Route, path } from './types';
import { exercisesFixture, yogaFixture } from '../fixtures/wellness.fixtures';

export const wellnessRoutes: Route[] = [
  { method: 'GET', pattern: path('/wellness/exercises'), handle: () => ({ data: { items: exercisesFixture } }) },
  { method: 'GET', pattern: path('/wellness/yoga'), handle: () => ({ data: { items: yogaFixture } }) },
];
