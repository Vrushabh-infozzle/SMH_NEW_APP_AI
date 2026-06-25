export const en = {
  common: {
    continue: 'Continue',
    begin: 'Begin',
    skip: 'Skip',
    retry: 'Try again',
    loading: 'Loading…',
    empty: 'Nothing here yet',
    error: 'Something went wrong',
  },
  auth: {
    welcomeBack: 'Welcome back',
    welcomeSub: 'Sign in to continue your journey toward stillness',
    email: 'Email address',
    password: 'Password',
    forgot: 'Forgot password?',
    login: 'Login',
    orContinue: 'Or continue with',
    noAccount: 'New to Star Magic?',
    createAccount: 'Create account',
  },
  home: {
    goodEvening: 'Good evening',
    todaysFrequency: "Today's frequency",
    continueJourney: 'Continue your journey',
    forYourEvening: 'For your evening',
    quietPractices: 'Quiet practices',
    seeAll: 'See all',
  },
  tabs: {
    home: 'Home',
    explore: 'Explore',
    plans: 'Plans',
    saved: 'Saved',
    profile: 'Profile',
  },
} as const;

export type Translations = typeof en;
