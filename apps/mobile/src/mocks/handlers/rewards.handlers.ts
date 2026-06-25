import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import {
  coinWalletFixture,
  coinHistoryFixture,
  earnRulesFixture,
  dayCompleteFixture,
} from '../fixtures/rewards.fixtures';

const base = env.apiUrl;

export const rewardsHandlers = [
  http.get(`${base}/coins/wallet`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty')
      return HttpResponse.json({ ...coinWalletFixture, balance: 0, weekly_earned: 0 });
    return HttpResponse.json(coinWalletFixture);
  }),

  http.get(`${base}/coins/history`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ transactions: [] });
    return HttpResponse.json(coinHistoryFixture);
  }),

  http.get(`${base}/coins/earn-rules`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ rules: [] });
    return HttpResponse.json(earnRulesFixture);
  }),

  http.get(`${base}/coins/day-complete`, async () => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    return HttpResponse.json(dayCompleteFixture);
  }),
];
