import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/**
 * Mark-lesson-complete mutation. The use-case returns Result (never throws);
 * on ok we refresh the lesson + parent course list/detail so progress bars update.
 */
export function useCompleteLesson(courseId?: string) {
  const { courses } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => courses.completeLesson(id),
    onSuccess: (result, id) => {
      if (!result.ok) return;
      void qc.invalidateQueries({ queryKey: qk.courses.lesson(id) });
      void qc.invalidateQueries({ queryKey: qk.courses.list });
      if (courseId) void qc.invalidateQueries({ queryKey: qk.courses.detail(courseId) });
    },
  });
}
