import type { LibraryRepository } from '../repositories/library.repository';

export const getMeditations = (repo: LibraryRepository) => repo.getMeditations();
