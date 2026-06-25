import { create } from 'zustand';
import type { Message } from '../../domain/entities/message';
import type { AiRepository } from '../../domain/repositories/ai.repository';
import { env } from '@/core/config/env';
import { MockAiDataSource } from '../../data/datasources/ai.mock';
import { LiveAiDataSource } from '../../data/datasources/ai.live';

/** Mock simulator in mock mode; live WebSocket Seer (Anthropic) in live mode. */
const ai: AiRepository = env.isMock ? new MockAiDataSource() : new LiveAiDataSource();

const STARTING_COINS = 3442;

/** Seeded greeting state — matches the design's opening exchange. */
const seed = (): Message[] => [
  {
    id: 'seed-greeting',
    role: 'assistant',
    text: 'Are you looking for something? I can help you find specific practices or guidance.',
    time: '4:56 PM',
  },
  { id: 'seed-user', role: 'user', text: 'Hello, good afternoon!', time: '4:57 PM' },
];

const clock = (): string =>
  new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

let counter = 0;
const nextId = (): string => `m-${Date.now().toString(36)}-${(counter += 1)}`;

interface AiState {
  messages: Message[];
  /** Magic Coins balance — each send spends one. */
  coins: number;
  /** True while a reply is streaming in (locks the composer). */
  sending: boolean;
  send: (text: string) => void;
  reset: () => void;
}

export const useAiStore = create<AiState>((set, get) => ({
  messages: seed(),
  coins: STARTING_COINS,
  sending: false,

  send: (raw) => {
    const text = raw.trim();
    if (!text || get().sending || get().coins <= 0) return;

    const userMsg: Message = { id: nextId(), role: 'user', text, time: clock() };
    const replyId = nextId();
    const replyMsg: Message = { id: replyId, role: 'assistant', text: '', streaming: true, time: clock() };

    // Append the user bubble, spend a coin, and open an empty streaming reply.
    set((s) => ({
      messages: [...s.messages, userMsg, replyMsg],
      coins: s.coins - 1,
      sending: true,
    }));

    ai.sendMessage(text, {
      onToken: (chunk) =>
        set((s) => ({
          messages: s.messages.map((m) =>
            m.id === replyId ? { ...m, text: m.text + chunk } : m,
          ),
        })),
      onDone: () =>
        set((s) => ({
          messages: s.messages.map((m) =>
            m.id === replyId ? { ...m, streaming: false } : m,
          ),
          sending: false,
        })),
    });
  },

  reset: () => set({ messages: seed(), coins: STARTING_COINS, sending: false }),
}));
