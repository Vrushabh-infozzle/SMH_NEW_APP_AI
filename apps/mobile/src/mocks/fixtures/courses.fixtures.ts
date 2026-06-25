import type {
  CourseDto,
  CourseDetailDto,
  LessonDto,
  ModuleDto,
} from '@/features/courses/data/dto/courses.dto';

// Public sample mp4s — safe to stream in expo-video.
const SAMPLE = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
const SAMPLE_2 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4';
const SAMPLE_3 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
const VIDS = [SAMPLE, SAMPLE_2, SAMPLE_3];

const lesson = (
  id: string,
  title: string,
  durationLabel: string,
  completed: boolean,
  vid = 0,
): LessonDto => ({
  id,
  title,
  duration_label: durationLabel,
  video_url: VIDS[vid % VIDS.length],
  completed,
});

/**
 * Mutable module trees, keyed by course id — POST /lessons/:id/complete flips
 * the `completed` flag here so progress recomputes live across the session.
 * Only *unlocked* courses carry module content (gated courses return []).
 */
export const courseModulesFixture: Record<string, ModuleDto[]> = {
  '12-strand-dna-activation-replay': [
    {
      id: 'dna-m1',
      title: 'Activation Replay',
      lessons: [
        lesson('dna-l1', 'Opening & Field Preparation', '14 min', false, 0),
        lesson('dna-l2', '12 Strand DNA Activation', '41 min', false, 1),
        lesson('dna-l3', 'Integration & Closing', '12 min', false, 2),
      ],
    },
  ],
};

// Real "Digital Courses" catalog (production workshop_resource). One membership course is
// unlocked (mock user is an Infinity Member); the Tutor purchase courses stay gated.
const COURSE_META: Record<string, Omit<CourseDto, 'lesson_count' | 'progress'>> = {
  '12-strand-dna-activation-replay': {
    id: '12-strand-dna-activation-replay',
    title: '12 Strand DNA Activation Protocol 2025 Replay',
    instructor: 'Jerry Sargeant',
    cover: 'https://www.starmagichealing.org/wp-content/uploads/2025/08/12-Strand-DNA_protocol_1080x1920px.jpg',
    duration_label: '',
    description: '',
    access_type: 'membership',
    price: '',
    locked: false,
    locked_message:
      'This section contains 12 Strand DNA Activation Protocol Replay videos for our Infinity Members who has purchased the Membership.',
  },
  'introductory-healing-training': {
    id: 'introductory-healing-training',
    title: 'Introductory Healing Training',
    instructor: 'Star Magic',
    cover: 'https://www.starmagichealing.org/wp-content/uploads/2025/11/WhatsApp-Image-2024-06-19-at-9.10.51-PM-1568x882-1.jpeg',
    duration_label: '',
    description: '',
    access_type: 'purchase',
    price: '£17.00',
    locked: true,
    locked_message: 'This section includes introductory healing videos for users who have purchased the course.',
  },
  'online-facilitator-training-level-1': {
    id: 'online-facilitator-training-level-1',
    title: 'Online Facilitator Training',
    instructor: 'Star Magic',
    cover: 'https://www.starmagichealing.org/wp-content/uploads/2026/02/Digital_FT1_course.webp',
    duration_label: 'Level 1',
    description: '',
    access_type: 'purchase',
    price: '£3333.00',
    locked: true,
    locked_message: 'This section contains Level 1 training videos for who has purchased the course.',
  },
  'online-facilitator-training-level-2': {
    id: 'online-facilitator-training-level-2',
    title: 'Star Magic Online Facilitator Training Level 2',
    instructor: 'Star Magic',
    cover: 'https://www.starmagichealing.org/wp-content/uploads/2026/02/Digital_FT2_course.webp',
    duration_label: 'Level 2',
    description: '',
    access_type: 'purchase',
    price: '£3333.00',
    locked: true,
    locked_message: 'This section contains Level 2 training Course content for who has purchased the course.',
  },
};

const lessonCount = (id: string): number =>
  (courseModulesFixture[id] ?? []).reduce((n, m) => n + m.lessons.length, 0);

const progressOf = (id: string): number => {
  const lessons = (courseModulesFixture[id] ?? []).flatMap((m) => m.lessons);
  if (!lessons.length) return 0;
  return lessons.filter((l) => l.completed).length / lessons.length;
};

export const courseSummary = (id: string): CourseDto => ({
  ...COURSE_META[id],
  lesson_count: lessonCount(id),
  progress: progressOf(id),
});

export const coursesListFixture = (): CourseDto[] =>
  Object.keys(COURSE_META).map(courseSummary);

export const courseDetailFixture = (id: string): CourseDetailDto => ({
  course: courseSummary(id),
  modules: courseModulesFixture[id] ?? [],
});

export const findLesson = (id: string): LessonDto | undefined => {
  for (const mods of Object.values(courseModulesFixture)) {
    for (const m of mods) {
      const l = m.lessons.find((x) => x.id === id);
      if (l) return l;
    }
  }
  return undefined;
};

/** Marks a lesson complete in-place; returns the updated lesson (or undefined). */
export const markLessonComplete = (id: string): LessonDto | undefined => {
  const l = findLesson(id);
  if (l) l.completed = true;
  return l;
};

export const courseHasMeta = (id: string): boolean => id in COURSE_META;
