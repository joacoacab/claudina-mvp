'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@/types';
import { authService } from '@/services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, accessToken: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    // Verificar autenticación con el backend
    const checkAuth = async () => {
      try {
        const stored = localStorage.getItem('claudina-auth');
        if (stored) {
          const authData = JSON.parse(stored);
          if (authData.state && authData.state.isAuthenticated && authData.state.user) {
            // Verificar con el backend si la sesión sigue válida
            await checkAuthStatus();
          }
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('claudina-auth');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = (userData: User, accessToken: string) => {
    setUser(userData);
    setIsAuthenticated(true);
    
    // Guardar en localStorage
    const authData = {
      state: {
        user: userData,
        isAuthenticated: true,
        accessToken,
      },
    };
    localStorage.setItem('claudina-auth', JSON.stringify(authData));
  };

  const checkAuthStatus = async () => {
    try {
      const response = await authService.getCurrentUser();
      setUser(response);
      setIsAuthenticated(true);
    } catch (error) {
      // Si no está autenticado, limpiar el estado
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('claudina-auth');
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('claudina-auth');
  };

  // No renderizar nada hasta que el componente esté montado
  if (!isMounted) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-claudina-primary"></div>
    </div>;
  }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 