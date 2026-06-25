import type { RealtimeGateway, RealtimeHandler } from './gateway';

/**
 * In-memory realtime gateway for mock mode. Features can drive it via emit()
 * (e.g. the AI Seer streams tokens by repeatedly emitting 'ai:token').
 */
export class MockRealtimeGateway implements RealtimeGateway {
  private handlers = new Map<string, Set<RealtimeHandler>>();

  async connect(): Promise<void> {
    /* no-op */
  }

  disconnect(): void {
    this.handlers.clear();
  }

  on(event: string, handler: RealtimeHandler): () => void {
    const set = this.handlers.get(event) ?? new Set();
    set.add(handler);
    this.handlers.set(event, set);
    return () => set.delete(handler);
  }

  send(_event: string, _data: unknown): void {
    /* mock: ignore outbound; feature mocks script responses via emit() */
  }

  /** Test/mock helper to push an event to subscribers. */
  emit(event: string, data: unknown): void {
    this.handlers.get(event)?.forEach((h) => h(data));
  }
}
