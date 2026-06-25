import type { LibraryRepository } from '../repositories/library.repository';

export const getCategories = (repo: LibraryRepository) => repo.getCategories();
