import type { AppResult } from '@/core/errors/app-error';
import type { WellnessItem } from '../entities/wellness-item';

export interface WellnessRepository {
  listExercises(): Promise<AppResult<WellnessItem[]>>;
  listYoga(): Promise<AppResult<WellnessItem[]>>;
}
