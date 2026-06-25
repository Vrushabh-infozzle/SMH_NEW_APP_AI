/** A completed (or stopped) breath session, posted to the API for history + streaks. */
export interface BreathSessionLog {
  /** The preset that was practiced. */
  presetId: string;
  /** How many cycles the user actually completed. */
  cyclesCompleted: number;
  /** Total cycles the session was configured for. */
  totalCycles: number;
  /** Elapsed practice time in seconds. */
  durationSec: number;
  /** ISO timestamp of when the session finished. */
  completedAt: string;
}

/** The server's acknowledgement of a saved session. */
export interface BreathSessionAck {
  id: string;
  presetId: string;
  durationSec: number;
}
