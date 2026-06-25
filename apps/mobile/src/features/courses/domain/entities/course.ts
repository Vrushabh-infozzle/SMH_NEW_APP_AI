/** How a course is gated. free = open · membership = Infinity Members · purchase = one-off buy. */
export type CourseAccess = 'free' | 'membership' | 'purchase';

export interface Course {
  id: string;
  title: string;
  instructor: string;
  cover: string;
  lessonCount: number;
  durationLabel: string;
  /** 0..1 completion across all lessons. */
  progress: number;
  description: string;
  accessType: CourseAccess;
  /** Display price for purchase courses, e.g. "£17.00" (empty = included with membership). */
  price: string;
  /** True when the current user can't access this course yet. */
  locked: boolean;
  /** Message shown to users without access. */
  lockedMessage: string;
}
