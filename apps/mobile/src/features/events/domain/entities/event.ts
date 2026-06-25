/** The person hosting / leading an event. */
export interface EventHost {
  name: string;
  avatar: string;
  /** Optional role line shown beneath the host name (e.g. "Founder · Star Magic Healing"). */
  role?: string;
}

/** One step in an event's "what to expect" agenda. */
export interface AgendaItem {
  title: string;
  /** Human-readable duration label (e.g. "5 min"). */
  duration: string;
}

/** A ticketed gathering in the events marketplace. */
export interface Event {
  id: string;
  title: string;
  host: EventHost;
  /** Display date (e.g. "Jul 24, 2025"). */
  date: string;
  /** Display time (e.g. "6:30 PM"). */
  time: string;
  /** Numeric ticket price (currency rendered in the UI). */
  price: number;
  image: string;
  /** Venue / address line. */
  location: string;
  /** Free-form description shown in "About this event". */
  about: string;
  /** Spots remaining label (e.g. "24 spots left"). */
  spotsLeft: string;
  /** Event type used by the marketplace filter (e.g. "Sound bath", "Wellness"). */
  type: string;
  agenda: AgendaItem[];
}
