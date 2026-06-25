import { create } from 'zustand';
import type { User } from '../../domain/entities/user';
import type { Session } from '../../domain/entities/session';

export type AuthStatus = 'unauthenticated' | 'authenticated';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  setSession: (session: Session) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'unauthenticated',
  user: null,
  setSession: (session) => set({ status: 'authenticated', user: session.user }),
  clear: () => set({ status: 'unauthenticated', user: null }),
}));
