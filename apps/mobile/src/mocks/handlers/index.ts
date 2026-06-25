import { authHandlers } from './auth.handlers';
import { authExtraHandlers } from './auth-extra.handlers';
import { homeHandlers } from './home.handlers';
import { onboardingHandlers } from './onboarding.handlers';
import { subscriptionHandlers } from './subscription.handlers';
import { libraryHandlers } from './library.handlers';
import { playerHandlers } from './player.handlers';
import { playlistHandlers } from './playlist.handlers';
import { breathHandlers } from './breath.handlers';
import { habitsHandlers } from './habits.handlers';
import { challengesHandlers } from './challenges.handlers';
import { leaderboardHandlers } from './leaderboard.handlers';
import { nutritionHandlers } from './nutrition.handlers';
import { wellnessHandlers } from './wellness.handlers';
import { communityHandlers } from './community.handlers';
import { eventsHandlers } from './events.handlers';
import { commerceHandlers } from './commerce.handlers';
import { supportHandlers } from './support.handlers';
import { paymentsHandlers } from './payments.handlers';
import { rewardsHandlers } from './rewards.handlers';
import { profileHandlers } from './profile.handlers';
import { coursesHandlers } from './courses.handlers';

export const handlers = [
  ...authHandlers,
  ...authExtraHandlers,
  ...homeHandlers,
  ...onboardingHandlers,
  ...subscriptionHandlers,
  ...libraryHandlers,
  ...playerHandlers,
  ...playlistHandlers,
  ...breathHandlers,
  ...habitsHandlers,
  ...challengesHandlers,
  ...leaderboardHandlers,
  ...nutritionHandlers,
  ...wellnessHandlers,
  ...communityHandlers,
  ...eventsHandlers,
  ...commerceHandlers,
  ...supportHandlers,
  ...paymentsHandlers,
  ...rewardsHandlers,
  ...profileHandlers,
  ...coursesHandlers,
];
