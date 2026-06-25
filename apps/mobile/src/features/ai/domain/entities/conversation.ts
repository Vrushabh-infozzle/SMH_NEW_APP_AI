import type { Message } from './message';

/** A single Seer chat session. Coins meter the user's Magic Coins balance. */
export interface Conversation {
  messages: Message[];
  coins: number;
}
