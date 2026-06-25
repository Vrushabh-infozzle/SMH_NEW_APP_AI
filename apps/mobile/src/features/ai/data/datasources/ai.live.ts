import { env } from '@/core/config/env';
import type { AiRepository, StreamHandlers } from '../../domain/repositories/ai.repository';

/** ws(s):// URL for the Seer socket, derived from the REST base (…/api/v1 → …/api/v1/ai/seer). */
function seerUrl(): string {
  return `${env.apiUrl.replace(/^http/, 'ws')}/ai/seer`;
}

/**
 * Live Seer data source. Opens a WebSocket per message, sends the prompt, and forwards
 * streamed token chunks to onToken until the server signals done. Returns a cancel fn.
 */
export class LiveAiDataSource implements AiRepository {
  sendMessage(prompt: string, handlers: StreamHandlers): () => void {
    let ws: WebSocket | null = null;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      handlers.onDone();
      try {
        ws?.close();
      } catch {
        /* noop */
      }
    };

    try {
      ws = new WebSocket(seerUrl());
    } catch {
      finish();
      return () => {};
    }

    ws.onopen = () => ws?.send(JSON.stringify({ prompt }));
    ws.onmessage = (e: WebSocketMessageEvent) => {
      try {
        const m = JSON.parse(typeof e.data === 'string' ? e.data : '');
        if (m.type === 'token') handlers.onToken(String(m.chunk ?? ''));
        else if (m.type === 'done' || m.type === 'error') finish();
      } catch {
        /* ignore malformed frame */
      }
    };
    ws.onerror = () => finish();
    ws.onclose = () => finish();

    return () => {
      try {
        ws?.close();
      } catch {
        /* noop */
      }
    };
  }
}
