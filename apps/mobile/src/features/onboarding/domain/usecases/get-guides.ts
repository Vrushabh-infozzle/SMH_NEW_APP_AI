import type { OnboardingRepository } from '../repositories/onboarding.repository';

export const getGuides = (repo: OnboardingRepository) => repo.getGuides();
