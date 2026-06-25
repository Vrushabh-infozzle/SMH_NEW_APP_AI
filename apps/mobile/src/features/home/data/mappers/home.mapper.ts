import type { HomeFeedDto } from '../dto/home.dto';
import type { HomeFeed } from '../../domain/entities/home-feed';

export const toHomeFeed = (d: HomeFeedDto): HomeFeed => ({
  greetingName: d.greeting_name,
  stats: {
    member: d.stats.member,
    magicScore: d.stats.magic_score,
    magicCoins: d.stats.magic_coins,
  },
  featured: { ...d.featured },
  continue: d.continue
    ? {
        id: d.continue.id,
        title: d.continue.title,
        minutesLeft: d.continue.minutes_left,
        progress: d.continue.progress,
        image: d.continue.image,
      }
    : null,
  upcomingLive: d.upcoming_live.map((l) => ({ ...l })),
  recommended: d.recommended.map((r) => ({ ...r })),
  activeChallenge: d.active_challenge
    ? {
        title: d.active_challenge.title,
        journeyLabel: d.active_challenge.journey_label,
        dayLabel: d.active_challenge.day_label,
        progress: d.active_challenge.progress,
      }
    : null,
});
