import type {
  BreathPresetDto,
  BreathSessionAckDto,
  BreathSessionLogDto,
} from '../dto/breath.dto';
import type { BreathPreset } from '../../domain/entities/breath-preset';
import type {
  BreathSessionAck,
  BreathSessionLog,
} from '../../domain/entities/breath-session-log';

export const toBreathPreset = (d: BreathPresetDto): BreathPreset => ({
  id: d.id,
  name: d.name,
  title: d.title,
  description: d.description,
  icon: d.icon,
  pattern: {
    inhaleSec: d.pattern.inhale_sec,
    holdSec: d.pattern.hold_sec,
    exhaleSec: d.pattern.exhale_sec,
    holdAfterSec: d.pattern.hold_after_sec,
    cycles: d.pattern.cycles,
  },
  accent: d.accent,
  image: d.image,
});

export const toBreathSessionAck = (d: BreathSessionAckDto): BreathSessionAck => ({
  id: d.id,
  presetId: d.preset_id,
  durationSec: d.duration_sec,
});

/** Domain → snake_case request body for POST /breath/sessions. */
export const toBreathSessionLogDto = (log: BreathSessionLog): BreathSessionLogDto => ({
  preset_id: log.presetId,
  cycles_completed: log.cyclesCompleted,
  total_cycles: log.totalCycles,
  duration_sec: log.durationSec,
  completed_at: log.completedAt,
});
