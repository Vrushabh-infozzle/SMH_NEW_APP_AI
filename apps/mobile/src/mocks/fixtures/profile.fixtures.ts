import type { ProfileDto, NotificationDto } from '@/features/profile/data/dto/profile.dto';

const avatar = (id: number) => `https://i.pravatar.cc/300?img=${id}`;

/** In-memory profile — handlers mutate it on PUT /me so edits persist across the session. */
export const profileFixture: ProfileDto = {
  id: 'u1',
  name: 'Jerry Lewis',
  email: 'jerry.lewis@example.com',
  avatar: avatar(68),
  membership: 'Infinity',
  stats: {
    streak: 12,
    sessions: 48,
    minutes: 552, // 9.2h this month
    coins: 1480,
  },
};

/** Applies an "edit profile" patch to the in-memory profile and returns the updated DTO. */
export const applyProfilePatch = (patch: { name?: string; email?: string }): ProfileDto => {
  if (typeof patch.name === 'string' && patch.name.trim()) profileFixture.name = patch.name.trim();
  if (typeof patch.email === 'string' && patch.email.trim()) profileFixture.email = patch.email.trim();
  return profileFixture;
};

/** In-memory notifications feed — flat list (entity shape); the screen groups by time bucket. */
export const notificationsFixture: NotificationDto[] = [
  { id: 'n1', icon: 'Sparkles', title: 'Your daily frequency is ready', body: '"Frequency Spa" — a 30-min sound bath awaits.', time: '2m ago', read: false },
  { id: 'n2', icon: 'Flame', title: 'Streak protected', body: 'You kept your 12-day streak alive. Keep glowing.', time: '1h ago', read: false },
  { id: 'n3', icon: 'Users', title: 'Maya replied to you', body: '"This session changed my evenings too 🌙"', time: '3h ago', read: true },
  { id: 'n4', icon: 'Trophy', title: 'Challenge milestone', body: 'Halfway through the 21-Day Stillness journey.', time: '1d ago', read: true },
  { id: 'n5', icon: 'Calendar', title: 'Live workshop tomorrow', body: 'Sound Healing with Amara · 7:00 PM.', time: '1d ago', read: true },
  { id: 'n6', icon: 'Gift', title: '150 Magic Coins earned', body: 'Day 3 complete — rewards added to your wallet.', time: '3d ago', read: true },
  { id: 'n7', icon: 'Moon', title: 'A gentle reminder', body: "It's been a few days. Your stillness is waiting.", time: '5d ago', read: true },
];
