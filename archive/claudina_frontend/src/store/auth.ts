import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  accessToken: string | null;
}

interface AuthActions {
  login: (user: User, accessToken: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // Estado inicial
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      accessToken: null,

      // Acciones
      login: (user: User, accessToken: string) =>
        set({
          user,
          isAuthenticated: true,
          accessToken,
          error: null,
        }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          accessToken: null,
          error: null,
        }),

      setLoading: (loading: boolean) =>
        set({
          isLoading: loading,
        }),

      setError: (error: string | null) =>
        set({
          error,
        }),

      clearError: () =>
        set({
          error: null,
        }),
    }),
    {
      name: 'claudina-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
      }),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        // Asegurar que el estado esté correcto después de la hidratación
        if (state) {
          state.isLoading = false;
        }
      },
    }
  )
); 