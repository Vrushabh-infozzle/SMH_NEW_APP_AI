import type { LibraryRepository } from '../repositories/library.repository';

export const getContent = (repo: LibraryRepository, id: string) => repo.getContent(id);
