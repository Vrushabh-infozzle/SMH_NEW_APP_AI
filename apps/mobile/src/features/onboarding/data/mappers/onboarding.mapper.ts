import type {
  OnboardingConfigDto,
  GuideDto,
} from '../dto/onboarding.dto';
import type { OnboardingConfig } from '../../domain/entities/onboarding';
import type { Guide } from '../../domain/entities/guide';

export const toOnboardingConfig = (d: OnboardingConfigDto): OnboardingConfig => ({
  goals: d.goals.map((g) => ({ ...g })),
  practices: d.practices.map((p) => ({ ...p })),
  experienceLevels: d.experience_levels.map((e) => ({ ...e })),
  guidanceStyles: d.guidance_styles.map((g) => ({ ...g })),
  reminderOptions: d.reminder_options.map((r) => ({ ...r })),
});

export const toGuide = (d: GuideDto): Guide => ({ ...d });
