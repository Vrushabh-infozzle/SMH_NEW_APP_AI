import { httpClient } from '@/core/http/client';
import {
  TrackDtoSchema,
  SessionCompleteDtoSchema,
  type TrackDto,
  type SessionCompleteDto,
} from '../dto/player.dto';

export type CompleteSessionInput = { durationSec: number; idempotencyKey: string };

export class PlayerRemoteDataSource {
  async getTrack(id: string): Promise<TrackDto> {
    const res = await httpClient.get(`/tracks/${id}`);
    return TrackDtoSchema.parse(res.data);
  }

  async completeSession(id: string, input: CompleteSessionInput): Promise<SessionCompleteDto> {
    const res = await httpClient.post(
      `/content/${id}/complete`,
      { duration_sec: input.durationSec },
      { headers: { 'Idempotency-Key': input.idempotencyKey } },
    );
    return SessionCompleteDtoSchema.parse(res.data);
  }
}
