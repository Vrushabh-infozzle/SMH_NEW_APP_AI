import { httpClient } from '@/core/http/client';
import type { LegalKind } from '../../domain/entities/support';
import { FaqDtoSchema, LegalDocDtoSchema, type FaqDto, type LegalDocDto } from '../dto/support.dto';

export class SupportRemoteDataSource {
  async getFaq(): Promise<FaqDto> {
    const res = await httpClient.get('/support/faq');
    return FaqDtoSchema.parse(res.data);
  }

  async getLegal(kind: LegalKind): Promise<LegalDocDto> {
    const res = await httpClient.get(`/support/legal/${kind}`);
    return LegalDocDtoSchema.parse(res.data);
  }
}
