export type WellnessKind = 'exercise' | 'yoga';

/** An editorial wellness session — a workout or a yoga flow. */
export interface WellnessItem {
  id: string;
  title: string;
  kicker: string;
  duration: string;
  image: string;
  kind: WellnessKind;
  /** Resolved Vimeo/HLS playback URL. */
  videoUrl: string;
}
