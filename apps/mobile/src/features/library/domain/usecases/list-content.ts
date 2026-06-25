import type { LibraryRepository } from '../repositories/library.repository';

export const listContent = (repo: LibraryRepository, category?: string) =>
  repo.listContent(category);
