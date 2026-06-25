import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import type { OnboardingAnswers } from '../../domain/entities/answers';

/** Submit mutation. The use-case returns Result (never throws); callers branch on result.ok. */
export function useSubmitOnboarding() {
  const { onboarding } = useServices();
  return useMutation({
    mutationFn: (answers: OnboardingAnswers) => onboarding.submit(answers),
  });
}
