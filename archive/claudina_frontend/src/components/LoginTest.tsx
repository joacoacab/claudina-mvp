'use client';

import { useState } from 'react';
import { useToast } from '@/contexts/ToastContext';

export default function LoginTest() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { showToast } = useToast();

  const testLogin = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      // Probar login directo con fetch
      const response = await fetch('http://localhost:8000/api/auth/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      setResult({ status: response.status, data, headers: Object.fromEntries(response.headers.entries()) });
      
      if (response.ok) {
        showToast('success', 'Login exitoso', 'Las credenciales son correctas');
      } else {
        showToast('error', 'Error en login', data.error || 'Error desconocido');
      }
    } catch (error: any) {
      setResult({ error: error.message });
      showToast('error', 'Error de conexión', error.message);
    } finally {
      setLoading(false);
    }
  };

  const testUser = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const response = await fetch('http://localhost:8000/api/auth/user/', {
        method: 'GET',
        credentials: 'include',
      });

      const data = await response.json();
      setResult({ status: response.status, data, headers: Object.fromEntries(response.headers.entries()) });
      
      if (response.ok) {
        showToast('success', 'Usuario obtenido', 'Sesión válida');
      } else {
        showToast('error', 'Error obteniendo usuario', data.detail || 'Error desconocido');
      }
    } catch (error: any) {
      setResult({ error: error.message });
      showToast('error', 'Error de conexión', error.message);
    } finally {
      setLoading(false);
    }
  };

  const testCSRF = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const response = await fetch('http://localhost:8000/api/auth/csrf/', {
        method: 'GET',
        credentials: 'include',
      });

      const data = await response.json();
      setResult({ status: response.status, data, headers: Object.fromEntries(response.headers.entries()) });
      
      if (response.ok) {
        showToast('success', 'CSRF obtenido', 'Token CSRF válido');
      } else {
        showToast('error', 'Error obteniendo CSRF', data.error || 'Error desconocido');
      }
    } catch (error: any) {
      setResult({ error: error.message });
      showToast('error', 'Error de conexión', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Prueba de Login</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input w-full"
            />
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={testLogin}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Probando...' : 'Probar Login'}
            </button>
            
            <button
              onClick={testUser}
              disabled={loading}
              className="btn btn-secondary"
            >
              {loading ? 'Probando...' : 'Probar Usuario'}
            </button>
            
            <button
              onClick={testCSRF}
              disabled={loading}
              className="btn btn-outline"
            >
              {loading ? 'Probando...' : 'Probar CSRF'}
            </button>
          </div>
        </div>
        
        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Resultado:</h3>
            <pre className="text-sm text-gray-600 overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
