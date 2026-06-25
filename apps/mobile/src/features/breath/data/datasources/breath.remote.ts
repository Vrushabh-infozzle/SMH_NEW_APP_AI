import { httpClient } from '@/core/http/client';
import {
  BreathPresetDtoSchema,
  BreathPresetsDtoSchema,
  BreathSessionAckDtoSchema,
  type BreathPresetDto,
  type BreathSessionAckDto,
} from '../dto/breath.dto';
import { toBreathSessionLogDto } from '../mappers/breath.mapper';
import type { BreathSessionLog } from '../../domain/entities/breath-session-log';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class BreathRemoteDataSource {
  async getPresets(): Promise<BreathPresetDto[]> {
    const res = await httpClient.get('/breath/presets');
    return BreathPresetsDtoSchema.parse(res.data).presets;
  }

  async getPreset(id: string): Promise<BreathPresetDto> {
    const res = await httpClient.get(`/breath/presets/${id}`);
    return BreathPresetDtoSchema.parse(res.data);
  }

  async saveSession(log: BreathSessionLog): Promise<BreathSessionAckDto> {
    const res = await httpClient.post('/breath/sessions', toBreathSessionLogDto(log));
    return BreathSessionAckDtoSchema.parse(res.data);
  }
}
