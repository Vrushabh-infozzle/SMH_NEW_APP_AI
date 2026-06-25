import { httpClient } from '@/core/http/client';
import { WellnessListDtoSchema, type WellnessItemDto } from '../dto/wellness.dto';

export class WellnessRemoteDataSource {
  async listExercises(): Promise<WellnessItemDto[]> {
    const res = await httpClient.get('/wellness/exercises');
    return WellnessListDtoSchema.parse(res.data).items;
  }

  async listYoga(): Promise<WellnessItemDto[]> {
    const res = await httpClient.get('/wellness/yoga');
    return WellnessListDtoSchema.parse(res.data).items;
  }
}
