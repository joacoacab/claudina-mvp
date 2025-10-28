'use client';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'operator';
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  // Por ahora, simplemente renderizar los children sin verificación
  // TODO: Implementar verificación de autenticación más adelante
  return <>{children}</>;
}
