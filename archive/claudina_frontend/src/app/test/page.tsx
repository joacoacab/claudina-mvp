'use client';

import ApiTest from '@/components/ApiTest';
import ConnectionTest from '@/components/ConnectionTest';
import LoginTest from '@/components/LoginTest';

export default function TestPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Página de Prueba - Conexión API</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ConnectionTest />
      <LoginTest />
      <ApiTest />
      </div>
    </div>
  );
}
