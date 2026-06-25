export interface FeaturedSession {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  duration: string;
  live: boolean;
  image: string;
}

export interface ContinueItem {
  id: string;
  title: string;
  minutesLeft: number;
  progress: number; // 0..1
  image: string;
}

export interface HomeStats {
  member: string; // e.g. "Infinity Core"
  magicScore: number;
  magicCoins: number;
}

export interface LiveSession {
  id: string;
  title: string;
  kind: string; // e.g. "Live Meditation"
  when: string; // e.g. "Today · 4:30 PM"
  image: string;
}

export interface RecItem {
  id: string;
  kicker: string; // e.g. "MEDITATION"
  title: string;
  meta: string; // e.g. "18 min"
  image: string;
}

export interface ActiveChallengeSummary {
  title: string;
  journeyLabel: string; // e.g. "14-DAY JOURNEY"
  dayLabel: string; // e.g. "Day 3 of 14"
  progress: number; // 0..1
}

export interface HomeFeed {
  greetingName: string;
  stats: HomeStats;
  featured: FeaturedSession;
  continue: ContinueItem | null;
  upcomingLive: LiveSession[];
  recommended: RecItem[];
  activeChallenge: ActiveChallengeSummary | null;
}
