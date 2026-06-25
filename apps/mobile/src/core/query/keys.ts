/** Centralized react-query keys. Each feature owns a namespace. */
export const qk = {
  auth: { session: ['auth', 'session'] as const },
  home: { feed: ['home', 'feed'] as const },
  onboarding: {
    config: ['onboarding', 'config'] as const,
    guides: ['onboarding', 'guides'] as const,
  },
  subscription: { plans: ['subscription', 'plans'] as const },
  library: {
    list: (category?: string) => ['library', 'list', category ?? 'all'] as const,
    content: (id: string) => ['library', 'content', id] as const,
    categories: ['library', 'categories'] as const,
    meditations: ['library', 'meditations'] as const,
  },
  player: {
    track: (id: string) => ['player', 'track', id] as const,
  },
  playlist: {
    list: ['playlist', 'list'] as const,
    detail: (id: string) => ['playlist', 'detail', id] as const,
    vault: ['playlist', 'vault'] as const,
  },
  breath: {
    presets: ['breath', 'presets'] as const,
    preset: (id: string) => ['breath', 'preset', id] as const,
  },
  habits: {
    list: ['habits', 'list'] as const,
    detail: (id: string) => ['habits', 'detail', id] as const,
  },
  challenges: {
    active: ['challenges', 'active'] as const,
    day: (day: number) => ['challenges', 'day', day] as const,
  },
  leaderboard: {
    board: ['leaderboard', 'board'] as const,
  },
  nutrition: {
    today: ['nutrition', 'today'] as const,
  },
  wellness: {
    exercises: ['wellness', 'exercises'] as const,
    yoga: ['wellness', 'yoga'] as const,
  },
  community: {
    feed: ['community', 'feed'] as const,
    thread: (id: string) => ['community', 'thread', id] as const,
    stories: ['community', 'stories'] as const,
  },
  events: {
    list: (filter?: string) => ['events', 'list', filter ?? 'all'] as const,
    detail: (id: string) => ['events', 'detail', id] as const,
    workshops: ['events', 'workshops'] as const,
  },
  blog: {
    list: ['blog', 'list'] as const,
    detail: (id: string) => ['blog', 'detail', id] as const,
  },
  commerce: {
    cart: ['commerce', 'cart'] as const,
    orders: ['commerce', 'orders'] as const,
  },
  support: {
    faq: ['support', 'faq'] as const,
    legal: (kind: string) => ['support', 'legal', kind] as const,
  },
  payments: {
    managedSubscription: ['payments', 'managed-subscription'] as const,
    methods: ['payments', 'methods'] as const,
  },
  rewards: {
    wallet: ['rewards', 'wallet'] as const,
    history: ['rewards', 'history'] as const,
    earnRules: ['rewards', 'earn-rules'] as const,
    dayComplete: ['rewards', 'day-complete'] as const,
  },
  courses: {
    list: ['courses', 'list'] as const,
    detail: (id: string) => ['courses', 'detail', id] as const,
    lesson: (id: string) => ['courses', 'lesson', id] as const,
  },
  profile: {
    me: ['profile', 'me'] as const,
    notifications: ['profile', 'notifications'] as const,
  },
} as const;
