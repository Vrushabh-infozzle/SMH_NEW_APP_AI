/** Realtime transport abstraction (community feed, AI Seer streaming, live calls). */
export type RealtimeHandler = (data: unknown) => void;

export interface RealtimeGateway {
  connect(): Promise<void>;
  disconnect(): void;
  /** Subscribe to an event; returns an unsubscribe fn. */
  on(event: string, handler: RealtimeHandler): () => void;
  send(event: string, data: unknown): void;
}
