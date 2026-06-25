import { httpClient } from '@/core/http/client';
import {
  HabitsDtoSchema,
  HabitDtoSchema,
  HabitDetailDtoSchema,
  type HabitDto,
  type HabitDetailDto,
} from '../dto/habits.dto';

export class HabitsRemoteDataSource {
  async getHabits(): Promise<HabitDto[]> {
    const res = await httpClient.get('/habits');
    return HabitsDtoSchema.parse(res.data).habits;
  }

  async getHabit(id: string): Promise<HabitDetailDto> {
    const res = await httpClient.get(`/habits/${id}`);
    return HabitDetailDtoSchema.parse(res.data);
  }

  async toggleHabit(id: string): Promise<HabitDto> {
    const res = await httpClient.post(`/habits/${id}/toggle`);
    return HabitDtoSchema.parse(res.data);
  }
}
