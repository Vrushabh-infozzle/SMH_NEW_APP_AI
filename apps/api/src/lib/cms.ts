/** Payload CMS client (F3.1). The gateway reads editorial content (categories/meditations/blog)
 *  from Payload's REST API and reshapes it into the app's exact snake_case DTOs. */

import { env } from '../env';

export type CmsCategory = { id: number; key: string; title: string; icon?: string; imageUrl?: string; order?: number };
export type CmsMeditation = {
  id: number;
  title: string;
  kicker?: string;
  type?: string;
  category?: CmsCategory | number | null;
  duration?: string;
  imageUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  description?: string;
  author?: string;
  featured?: boolean;
  tierRequired?: string;
  legacyId?: number;
  legacyVimeoId?: string;
  likeCount?: number;
  posterImageMedium?: string;
  slug?: string | null;
  createdAt?: string;
};
export type CmsBlog = {
  id: number;
  title: string;
  slug?: string | null;
  category?: string;
  imageUrl?: string;
  readTime?: string;
  excerpt?: string;
  authorName?: string;
  authorRole?: string;
  authorAvatar?: string;
  body?: { paragraph: string }[];
  featured?: boolean;
  createdAt?: string;
};

async function cmsGet<T = unknown>(pathAndQuery: string): Promise<T> {
  const res = await fetch(`${env.CMS_URL}/api/${pathAndQuery}`);
  if (!res.ok) throw new Error(`CMS ${pathAndQuery} → ${res.status}`);
  return res.json() as Promise<T>;
}

const PLACEHOLDER = 'https://picsum.photos/seed/starmagic/800/600';
const catTitle = (c: CmsMeditation['category']): string =>
  c && typeof c === 'object' ? (c.title ?? 'Meditation') : 'Meditation';

// ── fetchers ──
export async function cmsCategories(): Promise<CmsCategory[]> {
  return (await cmsGet<{ docs: CmsCategory[] }>('categories?limit=200&sort=order')).docs;
}
export async function cmsMeditations(): Promise<CmsMeditation[]> {
  return (await cmsGet<{ docs: CmsMeditation[] }>('meditations?limit=500&depth=1&sort=-createdAt')).docs;
}
export async function cmsBlogPosts(): Promise<CmsBlog[]> {
  return (await cmsGet<{ docs: CmsBlog[] }>('blog?limit=500&sort=-createdAt')).docs;
}

/** Public id = stable slug when present, else the Payload numeric id (stringified). */
export const medId = (m: CmsMeditation): string => m.slug || String(m.id);
export const blogId = (b: CmsBlog): string => b.slug || String(b.id);

export async function cmsFindMeditation(idOrSlug: string): Promise<CmsMeditation | null> {
  const all = await cmsMeditations();
  return all.find((m) => m.slug === idOrSlug || String(m.id) === idOrSlug) ?? null;
}
export async function cmsFindBlog(idOrSlug: string): Promise<CmsBlog | null> {
  const all = await cmsBlogPosts();
  return all.find((b) => b.slug === idOrSlug || String(b.id) === idOrSlug) ?? null;
}

/** A meditation is playable if it's free, or the user holds any paid membership. */
export function medUnlocked(m: CmsMeditation, membership?: string | null): boolean {
  if ((m.tierRequired ?? 'free') === 'free') return true;
  const tier = membership ?? 'free';
  return tier !== 'free' && tier !== 'guest';
}

// ── mappers → app DTOs ──
export const toContentItemDto = (m: CmsMeditation, membership?: string | null) => ({
  id: medId(m),
  title: m.title,
  kicker: m.kicker || 'Practice',
  duration: m.duration || '',
  image: m.imageUrl || PLACEHOLDER,
  poster_image_medium: m.posterImageMedium || m.imageUrl || PLACEHOLDER,
  category: catTitle(m.category),
  like_count: m.likeCount ?? 0,
  liked: false,
  unlocked: medUnlocked(m, membership),
  // Video teachings (Mystery School) carry a video URL; gated like audio.
  video_url: medUnlocked(m, membership) ? m.videoUrl || '' : '',
});

export const toContentDetailDto = (m: CmsMeditation, membership?: string | null) => ({
  ...toContentItemDto(m, membership),
  description: m.description || '',
  movements: [] as unknown[],
  author: m.author || 'Star Magic',
  audio_url: medUnlocked(m, membership) ? m.audioUrl || '' : '',
});

export const toBlogDto = (b: CmsBlog) => ({
  id: blogId(b),
  image: b.imageUrl || PLACEHOLDER,
  title: b.title,
  category: b.category || 'Wellness',
  read_time: b.readTime || '4 min read',
  excerpt: b.excerpt || '',
  author: { name: b.authorName || 'Star Magic', role: b.authorRole || 'Healer', avatar: b.authorAvatar || '' },
  body: Array.isArray(b.body) ? b.body.map((p) => p.paragraph) : [],
  featured: Boolean(b.featured),
});

// ───────────────────────── Wellness (F3.7) ─────────────────────────
export type CmsWellness = { id: number; slug?: string | null; title: string; kind?: string; kicker?: string; duration?: string; imageUrl?: string; videoUrl?: string; legacyVimeoId?: string };
export const wellId = (w: CmsWellness): string => w.slug || String(w.id);

export async function cmsWellness(): Promise<CmsWellness[]> {
  return (await cmsGet<{ docs: CmsWellness[] }>('wellness?limit=500&sort=order')).docs;
}
export async function cmsFindWellness(idOrSlug: string): Promise<CmsWellness | null> {
  return (await cmsWellness()).find((w) => w.slug === idOrSlug || String(w.id) === idOrSlug) ?? null;
}
export const toWellnessItemDto = (w: CmsWellness) => ({
  id: wellId(w),
  title: w.title,
  kicker: w.kicker || '',
  duration: w.duration || '',
  image: w.imageUrl || PLACEHOLDER,
  kind: (w.kind === 'yoga' ? 'yoga' : 'exercise') as 'exercise' | 'yoga',
  video_url: w.videoUrl || '',
});

// ───────────────────────── Events / Workshops (P9) ─────────────────────────
export type CmsEvent = {
  id: number; slug?: string | null; title: string;
  host?: { name?: string; avatar?: string; role?: string | null };
  date?: string; time?: string; price?: number; imageUrl?: string; location?: string;
  about?: string; spotsLeft?: string; type?: string; agenda?: { title: string; duration?: string }[];
};
export type CmsWorkshop = { id: number; slug?: string | null; title: string; subtitle?: string; date?: string; imageUrl?: string; included?: boolean; subscription?: boolean; shareUrl?: string };
export const eventId = (e: CmsEvent): string => e.slug || String(e.id);

export async function cmsEvents(): Promise<CmsEvent[]> {
  return (await cmsGet<{ docs: CmsEvent[] }>('events?limit=500&sort=order')).docs;
}
export async function cmsFindEvent(idOrSlug: string): Promise<CmsEvent | null> {
  return (await cmsEvents()).find((e) => e.slug === idOrSlug || String(e.id) === idOrSlug) ?? null;
}
export async function cmsWorkshops(): Promise<CmsWorkshop[]> {
  return (await cmsGet<{ docs: CmsWorkshop[] }>('workshops?limit=500&sort=order')).docs;
}
export const toEventDto = (e: CmsEvent) => ({
  id: eventId(e),
  title: e.title,
  host: {
    name: e.host?.name || 'Star Magic',
    avatar: e.host?.avatar || '',
    ...(e.host?.role ? { role: e.host.role } : {}),
  },
  date: e.date || '',
  time: e.time || '',
  price: e.price ?? 0,
  image: e.imageUrl || PLACEHOLDER,
  location: e.location || '',
  about: e.about || '',
  spots_left: e.spotsLeft || '',
  type: e.type || '',
  agenda: Array.isArray(e.agenda) ? e.agenda.map((a) => ({ title: a.title, duration: a.duration || '' })) : [],
});
export const toWorkshopDto = (w: CmsWorkshop) => ({
  id: eventId(w as unknown as CmsEvent),
  title: w.title,
  subtitle: w.subtitle || '',
  date: w.date || '',
  image: w.imageUrl || PLACEHOLDER,
  included: Boolean(w.included),
  subscription: Boolean(w.subscription),
  share_url: w.shareUrl || '',
});

// ───────────────────────── Courses (P9) ─────────────────────────
export type CmsLesson = { lessonId: string; title: string; durationLabel?: string; videoUrl?: string };
export type CmsModule = { title: string; lessons?: CmsLesson[] };
export type CourseAccess = 'free' | 'membership' | 'purchase';
export type CmsCourse = {
  id: number;
  slug?: string | null;
  title: string;
  instructor?: string;
  cover?: string;
  durationLabel?: string;
  description?: string;
  modules?: CmsModule[];
  // Access / catalog (mirrors production workshop_resource)
  accessType?: CourseAccess;
  price?: string | null;
  lockedMessage?: string | null;
};
export const courseId = (c: CmsCourse): string => c.slug || String(c.id);
export const courseLessons = (c: CmsCourse): CmsLesson[] => (c.modules ?? []).flatMap((m) => m.lessons ?? []);

// Membership tiers (matches auth-guard RANK). Infinity Member = core/infinity = 2.
const MEMBERSHIP_RANK: Record<string, number> = { guest: 0, free: 0, lite: 1, core: 2, infinity: 2 };
/** Whether a given user (by membership tier) can access a course.
 *  - free      → always open
 *  - membership→ Infinity Member (core/infinity) only
 *  - purchase  → requires a one-off entitlement; none exists yet, so locked until bought. */
export function courseUnlocked(c: CmsCourse, membership?: string | null): boolean {
  const access = c.accessType ?? 'membership';
  if (access === 'free') return true;
  if (access === 'membership') return (MEMBERSHIP_RANK[membership ?? 'free'] ?? 0) >= 2;
  return false; // 'purchase' — gated behind individual purchase (Tutor/Woo)
}

export async function cmsCourses(): Promise<CmsCourse[]> {
  return (await cmsGet<{ docs: CmsCourse[] }>('courses?limit=500&depth=2&sort=order')).docs;
}
export async function cmsFindCourse(idOrSlug: string): Promise<CmsCourse | null> {
  return (await cmsCourses()).find((c) => c.slug === idOrSlug || String(c.id) === idOrSlug) ?? null;
}
/** Find a lesson (and its course) by stable lessonId across all courses. */
export async function cmsFindLesson(lessonId: string): Promise<{ lesson: CmsLesson; course: CmsCourse } | null> {
  for (const course of await cmsCourses()) {
    const lesson = courseLessons(course).find((l) => l.lessonId === lessonId);
    if (lesson) return { lesson, course };
  }
  return null;
}
export const toCourseDto = (c: CmsCourse, done: Set<string>, membership?: string | null) => {
  const lessons = courseLessons(c);
  const completed = lessons.filter((l) => done.has(l.lessonId)).length;
  const locked = !courseUnlocked(c, membership);
  return {
    id: courseId(c),
    title: c.title,
    instructor: c.instructor || 'Star Magic',
    cover: c.cover || PLACEHOLDER,
    lesson_count: lessons.length,
    duration_label: c.durationLabel || '',
    progress: lessons.length ? completed / lessons.length : 0,
    description: c.description || '',
    access_type: c.accessType ?? 'membership',
    price: c.price || '',
    locked,
    locked_message: c.lockedMessage || '',
  };
};
export const toLessonDto = (l: CmsLesson, done: Set<string>) => ({
  id: l.lessonId,
  title: l.title,
  duration_label: l.durationLabel || '',
  video_url: l.videoUrl || '',
  completed: done.has(l.lessonId),
});

// ───────────────────────── Library: playlists / vault (Phase 4) ─────────────────────────
export type CmsTrack = { trackId: string; title: string; artist?: string; duration?: string; artwork?: string | null; downloaded?: boolean };
export type CmsPlaylist = { id: number; slug?: string | null; title: string; coverImage?: string | null; icon?: string | null; trackCount?: number; tracks?: CmsTrack[] };
export type CmsVaultItem = { id: number; slug?: string | null; title: string; image: string; sizeLabel?: string; downloaded?: boolean };
export const playlistId = (p: CmsPlaylist): string => p.slug || String(p.id);

export async function cmsPlaylists(): Promise<CmsPlaylist[]> {
  return (await cmsGet<{ docs: CmsPlaylist[] }>('playlists?limit=500&depth=1&sort=order')).docs;
}
export async function cmsFindPlaylist(idOrSlug: string): Promise<CmsPlaylist | null> {
  return (await cmsPlaylists()).find((p) => p.slug === idOrSlug || String(p.id) === idOrSlug) ?? null;
}
export async function cmsVault(): Promise<CmsVaultItem[]> {
  return (await cmsGet<{ docs: CmsVaultItem[] }>('vault?limit=500&sort=order')).docs;
}
export const toPlaylistDto = (p: CmsPlaylist) => ({
  id: playlistId(p),
  title: p.title,
  cover_image: p.coverImage ?? null,
  track_count: p.trackCount ?? (p.tracks?.length ?? 0),
  icon: p.icon ?? null,
});
export const toPlaylistTrackDto = (t: CmsTrack) => ({
  id: t.trackId,
  title: t.title,
  artist: t.artist || 'Star Magic',
  duration: t.duration || '',
  artwork: t.artwork ?? null,
  downloaded: Boolean(t.downloaded),
});
export const toVaultItemDto = (v: CmsVaultItem) => ({
  id: v.slug || String(v.id),
  title: v.title,
  image: v.image,
  size_label: v.sizeLabel || '0 MB',
  downloaded: Boolean(v.downloaded),
});
