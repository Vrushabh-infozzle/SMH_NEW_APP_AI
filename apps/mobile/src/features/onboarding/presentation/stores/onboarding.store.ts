import { create } from 'zustand';
import type { OnboardingAnswers } from '../../domain/entities/answers';

interface OnboardingState {
  step: number;
  selectedGoals: string[];
  selectedPractices: string[];
  experienceLevelId: string | null;
  guidanceStyleId: string | null;
  reminderOptionId: string | null;
  selectedGuideId: string | null;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  toggleGoal: (id: string) => void;
  togglePractice: (id: string) => void;
  setExperienceLevel: (id: string) => void;
  setGuidanceStyle: (id: string) => void;
  setReminderOption: (id: string) => void;
  setGuide: (id: string) => void;
  toAnswers: () => OnboardingAnswers;
  reset: () => void;
}

const toggle = (list: string[], id: string): string[] =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

const initial = {
  step: 0,
  selectedGoals: [] as string[],
  selectedPractices: [] as string[],
  experienceLevelId: null as string | null,
  guidanceStyleId: null as string | null,
  reminderOptionId: null as string | null,
  selectedGuideId: null as string | null,
};

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  ...initial,
  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: s.step + 1 })),
  prevStep: () => set((s) => ({ step: Math.max(0, s.step - 1) })),
  toggleGoal: (id) => set((s) => ({ selectedGoals: toggle(s.selectedGoals, id) })),
  togglePractice: (id) => set((s) => ({ selectedPractices: toggle(s.selectedPractices, id) })),
  setExperienceLevel: (id) => set({ experienceLevelId: id }),
  setGuidanceStyle: (id) => set({ guidanceStyleId: id }),
  setReminderOption: (id) => set({ reminderOptionId: id }),
  setGuide: (id) => set({ selectedGuideId: id }),
  toAnswers: () => {
    const s = get();
    return {
      goals: s.selectedGoals,
      practices: s.selectedPractices,
      experienceLevelId: s.experienceLevelId,
      guidanceStyleId: s.guidanceStyleId,
      reminderOptionId: s.reminderOptionId,
      guideId: s.selectedGuideId,
    };
  },
  reset: () => set(initial),
}));
