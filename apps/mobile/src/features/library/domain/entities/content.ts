export interface ContentItem {
  id: string;
  title: string;
  kicker: string;
  duration: string;
  image: string;
  category: string;
  /** Smaller poster (production poster_image_medium). */
  posterImageMedium: string;
  /** Real production like count. */
  likeCount: number;
  /** Whether the current user has liked it. */
  liked: boolean;
  /** False when gated behind a membership the user doesn't hold. */
  unlocked: boolean;
  /** Set for video teachings (Mystery School) — play with expo-video instead of audio. */
  videoUrl: string;
}

export interface Movement {
  index: number;
  title: string;
  timestamp: string;
}

export interface ContentDetail extends ContentItem {
  description: string;
  movements: Movement[];
  author: string;
  audioUrl: string;
}
