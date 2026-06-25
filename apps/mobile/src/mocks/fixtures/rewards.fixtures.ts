import type {
  CoinWalletDto,
  CoinHistoryDto,
  EarnRulesDto,
  DayCompleteDto,
} from '@/features/rewards/data/dto/rewards.dto';

export const coinWalletFixture: CoinWalletDto = {
  balance: 1240,
  currency: 'MGC',
  weekly_earned: 105,
};

export const coinHistoryFixture: CoinHistoryDto = {
  transactions: [
    { id: 'tx_1', title: 'Morning ritual complete', detail: 'Cold Shower', when: 'Today · 7:12 AM', amount: 15, kind: 'earn', icon: 'Sunrise' },
    { id: 'tx_2', title: 'Meditation finished', detail: '20 minutes clarity', when: 'Today · 6:40 AM', amount: 20, kind: 'earn', icon: 'Sparkles' },
    { id: 'tx_3', title: 'Reading streak', detail: '10 minutes reading', when: 'Yesterday', amount: 10, kind: 'earn', icon: 'BookOpen' },
    { id: 'tx_4', title: 'Gratitude practice', detail: 'Daily reflection', when: 'Yesterday', amount: 10, kind: 'earn', icon: 'HeartHandshake' },
    { id: 'tx_5', title: '7-day streak bonus', detail: 'Keep showing up', when: '2 days ago', amount: 50, kind: 'earn', icon: 'Flame' },
    { id: 'tx_6', title: 'Redeemed reward', detail: 'Sound bath unlock', when: '3 days ago', amount: 200, kind: 'spend', icon: 'Gift' },
  ],
};

export const earnRulesFixture: EarnRulesDto = {
  rules: [
    { icon: 'CheckCircle2', title: 'Complete a daily ritual', detail: 'Any tracked habit', coins: 15 },
    { icon: 'Activity', title: 'Morning stretch', detail: 'Once per day', coins: 10 },
    { icon: 'Sparkles', title: 'Finish a meditation', detail: 'Any length', coins: 20 },
    { icon: 'BookOpen', title: 'Reading', detail: '10 minutes', coins: 10 },
    { icon: 'HeartHandshake', title: 'Gratitude practice', detail: 'Daily reflection', coins: 10 },
    { icon: 'Trophy', title: 'Finish a challenge', detail: 'Complete all days', coins: 500 },
  ],
};

export const dayCompleteFixture: DayCompleteDto = {
  eyebrow: 'PINEAL GLAND ACTIVATION',
  title: 'Day 3 complete',
  message: 'You showed up for yourself today. The work compounds.',
  coins_earned: 150,
};
