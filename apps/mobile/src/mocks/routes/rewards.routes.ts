import { type Route, path } from './types';
import {
  coinWalletFixture,
  coinHistoryFixture,
  earnRulesFixture,
  dayCompleteFixture,
} from '../fixtures/rewards.fixtures';

export const rewardsRoutes: Route[] = [
  { method: 'GET', pattern: path('/coins/wallet'), handle: () => ({ data: coinWalletFixture }) },
  { method: 'GET', pattern: path('/coins/history'), handle: () => ({ data: coinHistoryFixture }) },
  { method: 'GET', pattern: path('/coins/earn-rules'), handle: () => ({ data: earnRulesFixture }) },
  { method: 'GET', pattern: path('/coins/day-complete'), handle: () => ({ data: dayCompleteFixture }) },
];
