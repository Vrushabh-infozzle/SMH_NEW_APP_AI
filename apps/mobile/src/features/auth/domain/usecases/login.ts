import type { AuthRepository } from '../repositories/auth.repository';
import type { Credentials } from '../entities/credentials';

export const login = (repo: AuthRepository, credentials: Credentials) => repo.login(credentials);
