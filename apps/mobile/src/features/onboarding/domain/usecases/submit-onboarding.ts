import type { OnboardingRepository } from '../repositories/onboarding.repository';
import type { OnboardingAnswers } from '../entities/answers';

export const submitOnboarding = (repo: OnboardingRepository, answers: OnboardingAnswers) =>
  repo.submitAnswers(answers);
