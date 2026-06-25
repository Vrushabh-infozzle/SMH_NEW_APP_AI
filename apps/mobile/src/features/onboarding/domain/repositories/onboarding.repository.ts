import type { AppResult } from '@/core/errors/app-error';
import type { OnboardingConfig } from '../entities/onboarding';
import type { Guide } from '../entities/guide';
import type { OnboardingAnswers } from '../entities/answers';

export interface OnboardingRepository {
  getConfig(): Promise<AppResult<OnboardingConfig>>;
  getGuides(): Promise<AppResult<Guide[]>>;
  submitAnswers(answers: OnboardingAnswers): Promise<AppResult<void>>;
}
