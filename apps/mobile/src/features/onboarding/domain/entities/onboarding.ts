/** A selectable goal/intention chip (Step 01 — "What calls you?"). */
export interface OnboardingGoal {
  id: string;
  label: string;
}

/** A practice the user is drawn to (Step 03 — "What are you drawn to?"). */
export interface OnboardingPractice {
  id: string;
  label: string;
}

/** A point on the journey (Step 02 — icon + title + description, single-select). */
export interface ExperienceLevel {
  id: string;
  icon: string;
  title: string;
  description: string;
}

/** A guidance voice/style (Step 04 — icon + title + description, single-select). */
export interface GuidanceStyle {
  id: string;
  icon: string;
  title: string;
  description: string;
}

/** A daily-reminder option (Step 06 — icon + label, single-select). */
export interface ReminderOption {
  id: string;
  icon: string;
  label: string;
}

/** Everything the onboarding wizard needs to render its steps. */
export interface OnboardingConfig {
  goals: OnboardingGoal[];
  practices: OnboardingPractice[];
  experienceLevels: ExperienceLevel[];
  guidanceStyles: GuidanceStyle[];
  reminderOptions: ReminderOption[];
}
