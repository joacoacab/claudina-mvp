'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from './Layout';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  useEffect(() => {
    // Esperar a que la verificación de autenticación esté completa
    if (!isLoading) {
      setHasCheckedAuth(true);
      
      // Solo redirigir si no está autenticado
      if (!isAuthenticated) {
        router.push('/login');
      }
    }
  }, [isAuthenticated, isLoading, router]);

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading || !hasCheckedAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-claudina-primary"></div>
      </div>
    );
  }

  // No renderizar nada si no está autenticado
  if (!isAuthenticated) {
    return null;
  }

  // Renderizar el contenido protegido
  return <Layout>{children}</Layout>;
} 