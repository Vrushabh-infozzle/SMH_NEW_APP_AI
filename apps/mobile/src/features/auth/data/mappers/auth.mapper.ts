import type { SessionDto, UserDto } from '../dto/auth.dto';
import type { Session } from '../../domain/entities/session';
import type { User } from '../../domain/entities/user';

export const toUser = (d: UserDto): User => ({
  id: d.id,
  name: d.name,
  email: d.email,
  avatarUrl: d.avatar_url,
  membership: d.membership,
});

export const toSession = (d: SessionDto): Session => ({
  accessToken: d.access_token,
  refreshToken: d.refresh_token,
  user: toUser(d.user),
});
