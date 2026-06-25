export interface ChallengeDayStatus {
  day: number;
  done: boolean;
}

export interface ChallengeReward {
  id: string;
  title: string;
  detail: string;
  when: string;
  amount: number;
  currency: string; // e.g. "MGC"
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  totalDays: number;
  currentDay: number; // days completed
  days: ChallengeDayStatus[];
  rewards: ChallengeReward[];
}

export interface ChallengeContentItem {
  id: string;
  title: string;
  meta: string;
  image: string;
  done: boolean;
}

export interface ChallengeDay {
  day: number;
  challengeTitle: string; // eyebrow, e.g. "HEALING 14 DAYS"
  title: string;
  subtitle: string;
  coinsReward: number;
  items: ChallengeContentItem[];
}
