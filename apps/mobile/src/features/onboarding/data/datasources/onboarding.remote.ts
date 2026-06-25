import { httpClient } from '@/core/http/client';
import {
  OnboardingConfigDtoSchema,
  GuidesDtoSchema,
  type OnboardingConfigDto,
  type GuideDto,
} from '../dto/onboarding.dto';
import type { OnboardingAnswers } from '../../domain/entities/answers';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class OnboardingRemoteDataSource {
  async getConfig(): Promise<OnboardingConfigDto> {
    const res = await httpClient.get('/onboarding/config');
    return OnboardingConfigDtoSchema.parse(res.data);
  }

  async getGuides(): Promise<GuideDto[]> {
    const res = await httpClient.get('/guides');
    return GuidesDtoSchema.parse(res.data).guides;
  }

  async submitAnswers(answers: OnboardingAnswers): Promise<void> {
    await httpClient.post('/onboarding', {
      goals: answers.goals,
      practices: answers.practices,
      experience_level_id: answers.experienceLevelId,
      guidance_style_id: answers.guidanceStyleId,
      reminder_option_id: answers.reminderOptionId,
      guide_id: answers.guideId,
    });
  }
}
