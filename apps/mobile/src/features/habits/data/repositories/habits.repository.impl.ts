import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { HabitsRepository } from '../../domain/repositories/habits.repository';
import type { Habit, HabitDetail } from '../../domain/entities/habit';
import { HabitsRemoteDataSource } from '../datasources/habits.remote';
import { toHabit, toHabitDetail } from '../mappers/habits.mapper';

export class HabitsRepositoryImpl implements HabitsRepository {
  constructor(private readonly remote: HabitsRemoteDataSource) {}

  async getHabits(): Promise<AppResult<Habit[]>> {
    try {
      return ok((await this.remote.getHabits()).map(toHabit));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getHabit(id: string): Promise<AppResult<HabitDetail>> {
    try {
      return ok(toHabitDetail(await this.remote.getHabit(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async toggleHabit(id: string): Promise<AppResult<Habit>> {
    try {
      return ok(toHabit(await this.remote.toggleHabit(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
