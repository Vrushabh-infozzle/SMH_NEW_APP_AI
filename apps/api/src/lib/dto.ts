/** Map Better Auth's user → the mobile app's exact DTO shapes (snake_case, free|infinity). */

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  membership?: string | null;
};

/** App's current enum is free|infinity. New tiers (lite/core) collapse to infinity until the
 *  app DTO is migrated to free|lite|core (Phase 1 reconciliation). */
export function toAppMembership(m?: string | null): 'free' | 'infinity' {
  return m && m !== 'free' ? 'infinity' : 'free';
}

export function toSessionDto(token: string, user: AuthUser) {
  return {
    access_token: token,
    refresh_token: token, // single session token for now; real rotation in F1.5
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar_url: user.image ?? undefined,
      membership: toAppMembership(user.membership),
    },
  };
}

export type ProfileStats = { streak?: number; sessions?: number; minutes?: number; coins?: number };

export function toProfileDto(user: AuthUser, stats: ProfileStats = {}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.image ?? '',
    membership: toAppMembership(user.membership),
    // streak/sessions/minutes land with F3.6 (practice tracking); coins are live (F6.1).
    stats: {
      streak: stats.streak ?? 0,
      sessions: stats.sessions ?? 0,
      minutes: stats.minutes ?? 0,
      coins: stats.coins ?? 0,
    },
  };
}
