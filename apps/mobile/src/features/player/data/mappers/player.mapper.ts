import type { TrackDto, SessionCompleteDto } from '../dto/player.dto';
import type { Track } from '../../domain/entities/track';
import type { SessionComplete } from '../../domain/entities/session-complete';

export const toTrack = (d: TrackDto): Track => ({
  id: d.id,
  kicker: d.kicker,
  title: d.title,
  subtitle: d.subtitle,
  artwork: d.artwork,
  audioUrl: d.audio_url,
  durationSec: d.duration_sec,
});

export const toSessionComplete = (d: SessionCompleteDto): SessionComplete => ({
  sessionId: d.session_id,
  coinsEarned: d.coins_earned,
  balance: d.balance,
  eyebrow: d.eyebrow,
  title: d.title,
  message: d.message,
});
