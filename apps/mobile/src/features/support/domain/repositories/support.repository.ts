import type { AppResult } from '@/core/errors/app-error';
import type { FaqItem, LegalDoc, LegalKind } from '../entities/support';

export interface SupportRepository {
  getFaq(): Promise<AppResult<FaqItem[]>>;
  getLegal(kind: LegalKind): Promise<AppResult<LegalDoc>>;
}
