/** An Infinity live workshop / streamed session. */
export interface Workshop {
  id: string;
  title: string;
  /** Sub-line describing the format (e.g. "30 Min Live Meditation"). */
  subtitle: string;
  /** Display date + time (e.g. "Jul 24, 2025 · 4:30 PM"). */
  date: string;
  image: string;
  /** True when the workshop is included in the member's current tier. */
  included: boolean;
  /** True when the workshop requires an upgraded subscription to join. */
  subscription: boolean;
  /** Shareable URL surfaced behind the "Copy link" affordance. */
  shareUrl: string;
}
