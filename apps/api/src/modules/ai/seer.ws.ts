import type { FastifyInstance } from 'fastify';
import { env } from '../../env';

// The Seer — a warm, grounded spiritual guide inside Star Magic Healing.
const SEER_SYSTEM = `You are "The Seer", a wise, warm, calming spiritual guide inside the Star Magic Healing wellness app.
You speak gently and concisely (2-4 sentences). You guide the user toward breathwork, meditation, stillness and
self-compassion, and may suggest specific practices (e.g. the Frequency of Stillness meditation, Pyramid breathing).
Never give medical advice; for distress, encourage reaching a professional. Stay poetic but practical.`;

// Used when no ANTHROPIC_API_KEY is set — keeps the feature working end-to-end offline.
const CANNED = [
  'I sense a restless mind tonight. Begin with three slow breaths, then let the Frequency of Stillness carry you — ten minutes is enough to soften the edges.',
  'Anxiety is energy without a channel. Place a hand on your chest, name what you feel, and breathe out twice as long as you breathe in. I am here with you.',
  'A gentle morning ritual: light, water, and a single grateful thought before your feet touch the floor. Would you like me to set a 10-minute aura practice?',
  'Stillness is not the absence of sound, but the presence of attention. Close your eyes — I will guide you toward the quiet you are seeking.',
];
let cursor = 0;

const tokenize = (s: string): string[] => s.match(/\S+\s*/g) ?? [s];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Registers the streaming Seer socket at /api/v1/ai/seer.
 *  Client sends {prompt}; server streams {type:'token',chunk} … then {type:'done'}. */
export async function registerSeerWs(app: FastifyInstance) {
  app.get('/api/v1/ai/seer', { websocket: true }, (socket) => {
    socket.on('message', async (raw: Buffer) => {
      let prompt = '';
      try {
        prompt = String(JSON.parse(raw.toString()).prompt ?? '');
      } catch {
        /* ignore malformed */
      }
      if (!prompt.trim()) return;

      try {
        if (env.ANTHROPIC_API_KEY) {
          const { default: Anthropic } = await import('@anthropic-ai/sdk');
          const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
          const stream = client.messages.stream({
            model: env.ANTHROPIC_MODEL,
            max_tokens: 1024,
            system: SEER_SYSTEM,
            messages: [{ role: 'user', content: prompt }],
          });
          stream.on('text', (text: string) => socket.send(JSON.stringify({ type: 'token', chunk: text })));
          await stream.finalMessage();
          socket.send(JSON.stringify({ type: 'done' }));
        } else {
          const reply = CANNED[cursor % CANNED.length]!;
          cursor += 1;
          for (const chunk of tokenize(reply)) {
            socket.send(JSON.stringify({ type: 'token', chunk }));
            await sleep(45);
          }
          socket.send(JSON.stringify({ type: 'done' }));
        }
      } catch {
        socket.send(JSON.stringify({ type: 'error', message: 'The Seer is resting. Please try again.' }));
      }
    });
  });
}
