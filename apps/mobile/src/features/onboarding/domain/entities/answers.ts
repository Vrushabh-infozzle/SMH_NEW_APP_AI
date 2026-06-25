/** The user's completed onboarding selections, submitted at the end of the wizard. */
export interface OnboardingAnswers {
  goals: string[];
  practices: string[];
  experienceLevelId: string | null;
  guidanceStyleId: string | null;
  reminderOptionId: string | null;
  guideId: string | null;
}
