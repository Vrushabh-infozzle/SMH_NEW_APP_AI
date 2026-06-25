import type { OnboardingRepository } from '../repositories/onboarding.repository';

export const getOnboardingConfig = (repo: OnboardingRepository) => repo.getConfig();
