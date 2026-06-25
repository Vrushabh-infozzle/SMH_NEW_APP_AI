import type { ChallengeDto, ChallengeDayDto } from '../dto/challenges.dto';
import type { Challenge, ChallengeDay } from '../../domain/entities/challenge';

export const toChallenge = (d: ChallengeDto): Challenge => ({
  id: d.id,
  title: d.title,
  description: d.description,
  totalDays: d.total_days,
  currentDay: d.current_day,
  days: d.days.map((x) => ({ day: x.day, done: x.done })),
  rewards: d.rewards.map((r) => ({
    id: r.id,
    title: r.title,
    detail: r.detail,
    when: r.when,
    amount: r.amount,
    currency: r.currency,
  })),
});

export const toChallengeDay = (d: ChallengeDayDto): ChallengeDay => ({
  day: d.day,
  challengeTitle: d.challenge_title,
  title: d.title,
  subtitle: d.subtitle,
  coinsReward: d.coins_reward,
  items: d.items.map((i) => ({
    id: i.id,
    title: i.title,
    meta: i.meta,
    image: i.image,
    done: i.done,
  })),
});
