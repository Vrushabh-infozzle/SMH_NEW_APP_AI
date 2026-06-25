/** Callbacks for a streamed assistant reply. */
export interface StreamHandlers {
  /** Called for each token chunk as it arrives. */
  onToken: (chunk: string) => void;
  /** Called once when the reply has fully streamed in. */
  onDone: () => void;
}

/**
 * Conversational AI ("The Seer"). The implementation streams the reply token by
 * token and returns a cancel fn so callers can abort an in-flight stream.
 */
export interface AiRepository {
  sendMessage(prompt: string, handlers: StreamHandlers): () => void;
}
