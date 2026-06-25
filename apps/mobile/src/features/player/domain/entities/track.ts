export interface Track {
  id: string;
  /** Eyebrow / category label shown above the title (e.g. "SOUND HEALING"). */
  kicker: string;
  title: string;
  /** Italic serif sub-line (e.g. "432Hz · Theta Descent"). */
  subtitle: string;
  artwork: string;
  audioUrl: string;
  durationSec: number;
}
