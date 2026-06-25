import { env } from '@/core/config/env';
import type { RealtimeGateway } from '@/core/realtime/gateway';
import { MockRealtimeGateway } from '@/core/realtime/mock.gateway';

import { AuthRemoteDataSource } from '@/features/auth/data/datasources/auth.remote';
import { AuthRepositoryImpl } from '@/features/auth/data/repositories/auth.repository.impl';
import { login as loginUseCase } from '@/features/auth/domain/usecases/login';
import { verifyOtp as verifyOtpUseCase } from '@/features/auth/domain/usecases/verify-otp';
import type { Credentials, RegisterInput } from '@/features/auth/domain/entities/credentials';
import type { VerifyOtpInput } from '@/features/auth/domain/entities/otp';

import { HomeRemoteDataSource } from '@/features/home/data/datasources/home.remote';
import { HomeRepositoryImpl } from '@/features/home/data/repositories/home.repository.impl';
import { getHomeFeed } from '@/features/home/domain/usecases/get-home-feed';

import { OnboardingRemoteDataSource } from '@/features/onboarding/data/datasources/onboarding.remote';
import { OnboardingRepositoryImpl } from '@/features/onboarding/data/repositories/onboarding.repository.impl';
import { getOnboardingConfig } from '@/features/onboarding/domain/usecases/get-onboarding-config';
import { getGuides } from '@/features/onboarding/domain/usecases/get-guides';
import { submitOnboarding } from '@/features/onboarding/domain/usecases/submit-onboarding';
import type { OnboardingAnswers } from '@/features/onboarding/domain/entities/answers';

import { SubscriptionRemoteDataSource } from '@/features/subscription/data/datasources/subscription.remote';
import { SubscriptionRepositoryImpl } from '@/features/subscription/data/repositories/subscription.repository.impl';
import { getPlans } from '@/features/subscription/domain/usecases/get-plans';

import { LibraryRemoteDataSource } from '@/features/library/data/datasources/library.remote';
import { LibraryRepositoryImpl } from '@/features/library/data/repositories/library.repository.impl';
import { getCategories } from '@/features/library/domain/usecases/get-categories';
import { listContent } from '@/features/library/domain/usecases/list-content';
import { getContent } from '@/features/library/domain/usecases/get-content';
import { getMeditations } from '@/features/library/domain/usecases/get-meditations';

import { PlayerRemoteDataSource } from '@/features/player/data/datasources/player.remote';
import { PlayerRepositoryImpl } from '@/features/player/data/repositories/player.repository.impl';
import { getTrack } from '@/features/player/domain/usecases/get-track';
import { completeSession } from '@/features/player/domain/usecases/complete-session';
import type { CompleteSessionInput } from '@/features/player/domain/repositories/player.repository';

import { PlaylistRemoteDataSource } from '@/features/playlist/data/datasources/playlist.remote';
import { PlaylistRepositoryImpl } from '@/features/playlist/data/repositories/playlist.repository.impl';
import { getPlaylists } from '@/features/playlist/domain/usecases/get-playlists';
import { getPlaylist } from '@/features/playlist/domain/usecases/get-playlist';
import { getVault } from '@/features/playlist/domain/usecases/get-vault';

import { BreathRemoteDataSource } from '@/features/breath/data/datasources/breath.remote';
import { BreathRepositoryImpl } from '@/features/breath/data/repositories/breath.repository.impl';
import { getPresets } from '@/features/breath/domain/usecases/get-presets';
import { getPreset } from '@/features/breath/domain/usecases/get-preset';
import { saveBreathSession } from '@/features/breath/domain/usecases/save-breath-session';
import type { BreathSessionLog } from '@/features/breath/domain/entities/breath-session-log';

import { HabitsRemoteDataSource } from '@/features/habits/data/datasources/habits.remote';
import { HabitsRepositoryImpl } from '@/features/habits/data/repositories/habits.repository.impl';
import { getHabits } from '@/features/habits/domain/usecases/get-habits';
import { getHabit } from '@/features/habits/domain/usecases/get-habit';
import { toggleHabit } from '@/features/habits/domain/usecases/toggle-habit';

import { ChallengesRemoteDataSource } from '@/features/challenges/data/datasources/challenges.remote';
import { ChallengesRepositoryImpl } from '@/features/challenges/data/repositories/challenges.repository.impl';
import { getActiveChallenge } from '@/features/challenges/domain/usecases/get-active-challenge';
import { getChallengeDay } from '@/features/challenges/domain/usecases/get-challenge-day';
import { completeDay } from '@/features/challenges/domain/usecases/complete-day';

import { LeaderboardRemoteDataSource } from '@/features/leaderboard/data/datasources/leaderboard.remote';
import { LeaderboardRepositoryImpl } from '@/features/leaderboard/data/repositories/leaderboard.repository.impl';
import { getLeaderboard } from '@/features/leaderboard/domain/usecases/get-leaderboard';

import { NutritionRemoteDataSource } from '@/features/nutrition/data/datasources/nutrition.remote';
import { NutritionRepositoryImpl } from '@/features/nutrition/data/repositories/nutrition.repository.impl';
import { getToday } from '@/features/nutrition/domain/usecases/get-today';
import { logMeal } from '@/features/nutrition/domain/usecases/log-meal';
import type { MealInput } from '@/features/nutrition/domain/entities/nutrition-day';

import { WellnessRemoteDataSource } from '@/features/wellness/data/datasources/wellness.remote';
import { WellnessRepositoryImpl } from '@/features/wellness/data/repositories/wellness.repository.impl';
import { listExercises } from '@/features/wellness/domain/usecases/list-exercises';
import { listYoga } from '@/features/wellness/domain/usecases/list-yoga';

import { CommunityRemoteDataSource } from '@/features/community/data/datasources/community.remote';
import { CommunityRepositoryImpl } from '@/features/community/data/repositories/community.repository.impl';
import { getStories } from '@/features/community/domain/usecases/get-stories';
import { getFeed } from '@/features/community/domain/usecases/get-feed';
import { getThread } from '@/features/community/domain/usecases/get-thread';
import { likePost } from '@/features/community/domain/usecases/like-post';
import { addComment } from '@/features/community/domain/usecases/add-comment';
import { reportPost } from '@/features/community/domain/usecases/report-post';

import { EventsRemoteDataSource } from '@/features/events/data/datasources/events.remote';
import { EventsRepositoryImpl } from '@/features/events/data/repositories/events.repository.impl';
import { listEvents } from '@/features/events/domain/usecases/list-events';
import { getEvent } from '@/features/events/domain/usecases/get-event';
import { bookEvent } from '@/features/events/domain/usecases/book-event';
import { listWorkshops } from '@/features/events/domain/usecases/list-workshops';

import { BlogRemoteDataSource } from '@/features/blog/data/datasources/blog.remote';
import { BlogRepositoryImpl } from '@/features/blog/data/repositories/blog.repository.impl';
import { listPosts } from '@/features/blog/domain/usecases/list-posts';
import { getPost } from '@/features/blog/domain/usecases/get-post';

import { CommerceRemoteDataSource } from '@/features/commerce/data/datasources/commerce.remote';
import { CommerceRepositoryImpl } from '@/features/commerce/data/repositories/commerce.repository.impl';
import { getCart } from '@/features/commerce/domain/usecases/get-cart';
import { getOrders } from '@/features/commerce/domain/usecases/get-orders';
import { placeOrder } from '@/features/commerce/domain/usecases/place-order';
import type { CartItem } from '@/features/commerce/domain/entities/cart-item';

import { SupportRemoteDataSource } from '@/features/support/data/datasources/support.remote';
import { SupportRepositoryImpl } from '@/features/support/data/repositories/support.repository.impl';
import { getFaq } from '@/features/support/domain/usecases/get-faq';
import { getLegal } from '@/features/support/domain/usecases/get-legal';
import type { LegalKind } from '@/features/support/domain/entities/support';

import { PaymentsRemoteDataSource } from '@/features/payments/data/datasources/payments.remote';
import { PaymentsRepositoryImpl } from '@/features/payments/data/repositories/payments.repository.impl';
import { getManagedSubscription } from '@/features/payments/domain/usecases/get-managed-subscription';
import { getPaymentMethods } from '@/features/payments/domain/usecases/get-payment-methods';
import { addCard } from '@/features/payments/domain/usecases/add-card';
import type { CardInput } from '@/features/payments/domain/entities/card-input';

import { RewardsRemoteDataSource } from '@/features/rewards/data/datasources/rewards.remote';
import { RewardsRepositoryImpl } from '@/features/rewards/data/repositories/rewards.repository.impl';
import { getWallet } from '@/features/rewards/domain/usecases/get-wallet';
import { getHistory } from '@/features/rewards/domain/usecases/get-history';
import { getEarnRules } from '@/features/rewards/domain/usecases/get-earn-rules';
import { getDayComplete } from '@/features/rewards/domain/usecases/get-day-complete';

import { ProfileRemoteDataSource } from '@/features/profile/data/datasources/profile.remote';
import { ProfileRepositoryImpl } from '@/features/profile/data/repositories/profile.repository.impl';
import { getProfile } from '@/features/profile/domain/usecases/get-profile';
import { updateProfile } from '@/features/profile/domain/usecases/update-profile';
import { changePassword } from '@/features/profile/domain/usecases/change-password';
import { deleteAccount } from '@/features/profile/domain/usecases/delete-account';
import { getNotifications } from '@/features/profile/domain/usecases/get-notifications';
import type { UpdateProfileInput, ChangePasswordInput } from '@/features/profile/domain/entities/profile';

import { CoursesRemoteDataSource } from '@/features/courses/data/datasources/courses.remote';
import { CoursesRepositoryImpl } from '@/features/courses/data/repositories/courses.repository.impl';
import { listCourses } from '@/features/courses/domain/usecases/list-courses';
import { getCourse } from '@/features/courses/domain/usecases/get-course';
import { getLesson } from '@/features/courses/domain/usecases/get-lesson';
import { completeLesson } from '@/features/courses/domain/usecases/complete-lesson';

/**
 * Composition root — builds repositories from data sources and exposes use-cases.
 * Presentation depends only on these use-case facades (never on data/ directly).
 */
export function buildContainer() {
  const realtime: RealtimeGateway = new MockRealtimeGateway();
  void env;

  const authRepo = new AuthRepositoryImpl(new AuthRemoteDataSource());
  const homeRepo = new HomeRepositoryImpl(new HomeRemoteDataSource());
  const onboardingRepo = new OnboardingRepositoryImpl(new OnboardingRemoteDataSource());
  const subscriptionRepo = new SubscriptionRepositoryImpl(new SubscriptionRemoteDataSource());
  const libraryRepo = new LibraryRepositoryImpl(new LibraryRemoteDataSource());
  const playerRepo = new PlayerRepositoryImpl(new PlayerRemoteDataSource());
  const playlistRepo = new PlaylistRepositoryImpl(new PlaylistRemoteDataSource());
  const breathRepo = new BreathRepositoryImpl(new BreathRemoteDataSource());
  const habitsRepo = new HabitsRepositoryImpl(new HabitsRemoteDataSource());
  const challengesRepo = new ChallengesRepositoryImpl(new ChallengesRemoteDataSource());
  const leaderboardRepo = new LeaderboardRepositoryImpl(new LeaderboardRemoteDataSource());
  const nutritionRepo = new NutritionRepositoryImpl(new NutritionRemoteDataSource());
  const wellnessRepo = new WellnessRepositoryImpl(new WellnessRemoteDataSource());
  const communityRepo = new CommunityRepositoryImpl(new CommunityRemoteDataSource());
  const eventsRepo = new EventsRepositoryImpl(new EventsRemoteDataSource());
  const blogRepo = new BlogRepositoryImpl(new BlogRemoteDataSource());
  const commerceRepo = new CommerceRepositoryImpl(new CommerceRemoteDataSource());
  const supportRepo = new SupportRepositoryImpl(new SupportRemoteDataSource());
  const paymentsRepo = new PaymentsRepositoryImpl(new PaymentsRemoteDataSource());
  const rewardsRepo = new RewardsRepositoryImpl(new RewardsRemoteDataSource());
  const profileRepo = new ProfileRepositoryImpl(new ProfileRemoteDataSource());
  const coursesRepo = new CoursesRepositoryImpl(new CoursesRemoteDataSource());

  return {
    realtime,
    auth: {
      login: (c: Credentials) => loginUseCase(authRepo, c),
      register: (i: RegisterInput) => authRepo.register(i),
      requestPasswordReset: (email: string) => authRepo.requestPasswordReset(email),
      verifyOtp: (i: VerifyOtpInput) => verifyOtpUseCase(authRepo, i),
      resendOtp: (email: string) => authRepo.resendOtp(email),
      logout: () => authRepo.logout(),
    },
    home: {
      getFeed: () => getHomeFeed(homeRepo),
    },
    onboarding: {
      getConfig: () => getOnboardingConfig(onboardingRepo),
      getGuides: () => getGuides(onboardingRepo),
      submit: (answers: OnboardingAnswers) => submitOnboarding(onboardingRepo, answers),
    },
    subscription: {
      getPlans: () => getPlans(subscriptionRepo),
    },
    library: {
      getCategories: () => getCategories(libraryRepo),
      listContent: (category?: string) => listContent(libraryRepo, category),
      getContent: (id: string) => getContent(libraryRepo, id),
      getMeditations: () => getMeditations(libraryRepo),
    },
    player: {
      getTrack: (id: string) => getTrack(playerRepo, id),
      completeSession: (id: string, input: CompleteSessionInput) =>
        completeSession(playerRepo, id, input),
    },
    playlist: {
      getPlaylists: () => getPlaylists(playlistRepo),
      getPlaylist: (id: string) => getPlaylist(playlistRepo, id),
      getVault: () => getVault(playlistRepo),
    },
    breath: {
      getPresets: () => getPresets(breathRepo),
      getPreset: (id: string) => getPreset(breathRepo, id),
      saveSession: (log: BreathSessionLog) => saveBreathSession(breathRepo, log),
    },
    habits: {
      getHabits: () => getHabits(habitsRepo),
      getHabit: (id: string) => getHabit(habitsRepo, id),
      toggleHabit: (id: string) => toggleHabit(habitsRepo, id),
    },
    challenges: {
      getActiveChallenge: () => getActiveChallenge(challengesRepo),
      getChallengeDay: (day: number) => getChallengeDay(challengesRepo, day),
      completeDay: (day: number) => completeDay(challengesRepo, day),
    },
    leaderboard: {
      getLeaderboard: () => getLeaderboard(leaderboardRepo),
    },
    nutrition: {
      getToday: () => getToday(nutritionRepo),
      logMeal: (meal: MealInput) => logMeal(nutritionRepo, meal),
    },
    wellness: {
      listExercises: () => listExercises(wellnessRepo),
      listYoga: () => listYoga(wellnessRepo),
    },
    community: {
      getStories: () => getStories(communityRepo),
      getFeed: () => getFeed(communityRepo),
      getThread: (id: string) => getThread(communityRepo, id),
      likePost: (id: string) => likePost(communityRepo, id),
      addComment: (id: string, text: string) => addComment(communityRepo, id, text),
      reportPost: (id: string) => reportPost(communityRepo, id),
    },
    events: {
      listEvents: (filter?: string) => listEvents(eventsRepo, filter),
      getEvent: (id: string) => getEvent(eventsRepo, id),
      book: (eventId: string) => bookEvent(eventsRepo, eventId),
      listWorkshops: () => listWorkshops(eventsRepo),
    },
    blog: {
      listPosts: () => listPosts(blogRepo),
      getPost: (id: string) => getPost(blogRepo, id),
    },
    commerce: {
      getCart: () => getCart(commerceRepo),
      getOrders: () => getOrders(commerceRepo),
      placeOrder: (items: CartItem[]) => placeOrder(commerceRepo, items),
    },
    support: {
      getFaq: () => getFaq(supportRepo),
      getLegal: (kind: LegalKind) => getLegal(supportRepo, kind),
    },
    payments: {
      getManagedSubscription: () => getManagedSubscription(paymentsRepo),
      getPaymentMethods: () => getPaymentMethods(paymentsRepo),
      addCard: (card: CardInput) => addCard(paymentsRepo, card),
    },
    rewards: {
      getWallet: () => getWallet(rewardsRepo),
      getHistory: () => getHistory(rewardsRepo),
      getEarnRules: () => getEarnRules(rewardsRepo),
      getDayComplete: () => getDayComplete(rewardsRepo),
    },
    profile: {
      getProfile: () => getProfile(profileRepo),
      updateProfile: (input: UpdateProfileInput) => updateProfile(profileRepo, input),
      changePassword: (input: ChangePasswordInput) => changePassword(profileRepo, input),
      deleteAccount: () => deleteAccount(profileRepo),
      getNotifications: () => getNotifications(profileRepo),
    },
    courses: {
      listCourses: () => listCourses(coursesRepo),
      getCourse: (id: string) => getCourse(coursesRepo, id),
      getLesson: (id: string) => getLesson(coursesRepo, id),
      completeLesson: (id: string) => completeLesson(coursesRepo, id),
    },
  };
}

export type Services = ReturnType<typeof buildContainer>;
