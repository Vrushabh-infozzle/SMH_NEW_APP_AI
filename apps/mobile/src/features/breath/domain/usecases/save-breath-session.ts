import type { BreathRepository } from '../repositories/breath.repository';
import type { BreathSessionLog } from '../entities/breath-session-log';

export const saveBreathSession = (repo: BreathRepository, log: BreathSessionLog) =>
  repo.saveSession(log);
