import type { SupportRepository } from '../repositories/support.repository';
import type { LegalKind } from '../entities/support';

export const getLegal = (repo: SupportRepository, kind: LegalKind) => repo.getLegal(kind);
