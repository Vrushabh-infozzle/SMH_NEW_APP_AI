import type { AiRepository, StreamHandlers } from '../../domain/repositories/ai.repository';

/** Canned Seer replies — picked round-robin so each send feels fresh. */
const REPLY_POOL = [
  "I sense a restless mind tonight. Begin with three slow breaths, then let the Frequency of Stillness carry you — ten minutes is enough to soften the edges.",
  'Anxiety is energy without a channel. Place a hand on your chest, name what you feel, and breathe out twice as long as you breathe in. I am here with you.',
  'A gentle morning ritual: light, water, and a single grateful thought before your feet touch the floor. Would you like me to set a 10-minute aura practice?',
  'Stillness is not the absence of sound, but the presence of attention. Close your eyes — I will guide you toward the quiet you are seeking.',
];

/**
 * Mock AI data source. Streams a canned reply token-by-token over ~1.5s using
 * timers, faithfully imitating a server-sent stream without any network.
 */
export class MockAiDataSource implements AiRepository {
  private cursor = 0;

  sendMessage(_prompt: string, handlers: StreamHandlers): () => void {
    const reply = REPLY_POOL[this.cursor % REPLY_POOL.length];
    this.cursor += 1;

    // Split into word chunks (keep the trailing space so bubbles read naturally).
    const tokens = reply.match(/\S+\s*/g) ?? [reply];
    const step = Math.max(40, Math.floor(1500 / tokens.length));

    let i = 0;
    const timer = setInterval(() => {
      if (i >= tokens.length) {
        clearInterval(timer);
        handlers.onDone();
        return;
      }
      handlers.onToken(tokens[i]);
      i += 1;
    }, step);

    return () => clearInterval(timer);
  }
}
