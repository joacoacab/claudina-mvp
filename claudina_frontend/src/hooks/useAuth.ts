'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';

export function useAuth() {
  const [isHydrated, setIsHydrated] = useState(false);
  const authStore = useAuthStore();

  useEffect(() => {
    // Marcar como hidratado inmediatamente
    setIsHydrated(true);
  }, []);

  // Retornar estado de carga hasta que esté hidratado
  if (!isHydrated) {
    return {
      user: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,
      accessToken: null,
      login: authStore.login,
      logout: authStore.logout,
      setLoading: authStore.setLoading,
      setError: authStore.setError,
      clearError: authStore.clearError,
    };
  }

  return authStore;
} 