import type { AppResult } from '@/core/errors/app-error';
import type { BreathPreset } from '../entities/breath-preset';
import type { BreathSessionLog, BreathSessionAck } from '../entities/breath-session-log';

export interface BreathRepository {
  getPresets(): Promise<AppResult<BreathPreset[]>>;
  getPreset(id: string): Promise<AppResult<BreathPreset>>;
  saveSession(log: BreathSessionLog): Promise<AppResult<BreathSessionAck>>;
}
