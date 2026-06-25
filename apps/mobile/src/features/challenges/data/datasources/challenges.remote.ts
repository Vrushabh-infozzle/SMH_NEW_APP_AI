import { httpClient } from '@/core/http/client';
import {
  ChallengeDtoSchema,
  ChallengeDayDtoSchema,
  type ChallengeDto,
  type ChallengeDayDto,
} from '../dto/challenges.dto';

export class ChallengesRemoteDataSource {
  async getActiveChallenge(): Promise<ChallengeDto> {
    const res = await httpClient.get('/challenges/active');
    return ChallengeDtoSchema.parse(res.data);
  }

  async getChallengeDay(day: number): Promise<ChallengeDayDto> {
    const res = await httpClient.get(`/challenges/active/days/${day}`);
    return ChallengeDayDtoSchema.parse(res.data);
  }

  async completeDay(day: number): Promise<ChallengeDto> {
    const res = await httpClient.post(`/challenges/active/days/${day}/complete`);
    return ChallengeDtoSchema.parse(res.data);
  }
}
