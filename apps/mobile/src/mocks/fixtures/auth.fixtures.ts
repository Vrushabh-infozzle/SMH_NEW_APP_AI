import type { SessionDto } from '@/features/auth/data/dto/auth.dto';

export const sessionFixture: SessionDto = {
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  user: {
    id: 'u1',
    name: 'Jerry',
    email: 'jerry@cosmos.com',
    avatar_url: 'https://i.pravatar.cc/240?img=12',
    membership: 'infinity',
  },
};
