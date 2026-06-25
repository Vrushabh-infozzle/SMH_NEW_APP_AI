export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  /** True while the assistant reply is still streaming tokens in. */
  streaming?: boolean;
  /** Wall-clock label shown under the bubble (e.g. "4:57 PM"). */
  time: string;
}
