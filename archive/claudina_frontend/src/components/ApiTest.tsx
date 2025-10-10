'use client';

import { useState } from 'react';
import { authService } from '@/services/api';

export default function ApiTest() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  const testLogin = async () => {
    setLoading(true);
    try {
      const response = await authService.login({
        username: 'admin',
        password: 'admin'
      });
      setResult(JSON.stringify(response, null, 2));
    } catch (error: any) {
      setResult(`Error: ${error.message}\n\nDetalles: ${JSON.stringify(error.response?.data, null, 2)}`);
    } finally {
      setLoading(false);
    }
  };

  const testCurrentUser = async () => {
    setLoading(true);
    try {
      const response = await authService.getCurrentUser();
      setResult(JSON.stringify(response, null, 2));
    } catch (error: any) {
      setResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Prueba de API</h2>
      <div className="space-y-2">
        <button 
          onClick={testLogin}
          disabled={loading}
          className="btn btn-primary w-full"
        >
          {loading ? 'Probando...' : 'Probar Login'}
        </button>
        <button 
          onClick={testCurrentUser}
          disabled={loading}
          className="btn btn-secondary w-full"
        >
          {loading ? 'Probando...' : 'Probar GetCurrentUser'}
        </button>
      </div>
      {result && (
        <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
          {result}
        </pre>
      )}
    </div>
  );
}
