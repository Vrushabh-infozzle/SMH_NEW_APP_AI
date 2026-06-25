import type { Route } from './types';
import { homeRoutes } from './home.routes';
import { authRoutes } from './auth.routes';
import { onboardingRoutes } from './onboarding.routes';
import { libraryRoutes } from './library.routes';
import { playerRoutes } from './player.routes';
import { playlistRoutes } from './playlist.routes';
import { breathRoutes } from './breath.routes';
import { habitsRoutes } from './habits.routes';
import { challengesRoutes } from './challenges.routes';
import { leaderboardRoutes } from './leaderboard.routes';
import { nutritionRoutes } from './nutrition.routes';
import { wellnessRoutes } from './wellness.routes';
import { communityRoutes } from './community.routes';
import { eventsRoutes } from './events.routes';
import { blogRoutes } from './blog.routes';
import { commerceRoutes } from './commerce.routes';
import { subscriptionRoutes } from './subscription.routes';
import { paymentsRoutes } from './payments.routes';
import { rewardsRoutes } from './rewards.routes';
import { profileRoutes } from './profile.routes';
import { supportRoutes } from './support.routes';
import { coursesRoutes } from './courses.routes';

export const allRoutes: Route[] = [
  ...homeRoutes,
  ...authRoutes,
  ...onboardingRoutes,
  ...libraryRoutes,
  ...playerRoutes,
  ...playlistRoutes,
  ...breathRoutes,
  ...habitsRoutes,
  ...challengesRoutes,
  ...leaderboardRoutes,
  ...nutritionRoutes,
  ...wellnessRoutes,
  ...communityRoutes,
  ...eventsRoutes,
  ...blogRoutes,
  ...commerceRoutes,
  ...subscriptionRoutes,
  ...paymentsRoutes,
  ...rewardsRoutes,
  ...profileRoutes,
  ...supportRoutes,
  ...coursesRoutes,
];
