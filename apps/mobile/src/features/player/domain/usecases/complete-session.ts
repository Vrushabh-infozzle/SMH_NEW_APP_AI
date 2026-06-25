import type {
  PlayerRepository,
  CompleteSessionInput,
} from '../repositories/player.repository';

export const completeSession = (repo: PlayerRepository, id: string, input: CompleteSessionInput) =>
  repo.completeSession(id, input);
