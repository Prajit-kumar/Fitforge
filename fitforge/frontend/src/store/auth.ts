import { create } from 'zustand';
import { authService, User } from '@/services/auth';

type AuthState = {
  user: User | null;
  loading: boolean;
  initialised: boolean;
  setUser: (u: User | null) => void;
  hydrate: () => Promise<void>;
  signOut: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialised: false,
  setUser: (u) => set({ user: u }),
  async hydrate() {
    set({ loading: true });
    try {
      const user = await authService.me();
      set({ user, loading: false, initialised: true });
    } catch {
      set({ user: null, loading: false, initialised: true });
    }
  },
  signOut() {
    authService.logout();
    set({ user: null });
  },
}));
