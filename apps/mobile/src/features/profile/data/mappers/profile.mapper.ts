import type { ProfileDto, NotificationDto } from '../dto/profile.dto';
import type { Profile } from '../../domain/entities/profile';
import type { NotificationItem } from '../../domain/entities/notification';

export const toProfile = (d: ProfileDto): Profile => ({
  id: d.id,
  name: d.name,
  email: d.email,
  avatar: d.avatar,
  membership: d.membership,
  stats: {
    streak: d.stats.streak,
    sessions: d.stats.sessions,
    minutes: d.stats.minutes,
    coins: d.stats.coins,
  },
});

export const toNotification = (d: NotificationDto): NotificationItem => ({
  id: d.id,
  title: d.title,
  body: d.body,
  time: d.time,
  icon: d.icon,
  read: d.read,
});
