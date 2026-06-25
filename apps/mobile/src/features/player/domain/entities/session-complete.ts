/** Reward returned when a session/meditation is completed (F3.6). */
export interface SessionComplete {
  sessionId: string;
  coinsEarned: number;
  balance: number;
  eyebrow: string;
  title: string;
  message: string;
}
