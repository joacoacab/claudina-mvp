'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface ServiceStatus {
  name: string;
  status: 'loading' | 'success' | 'error';
  message: string;
}

export default function ConnectionTest() {
  const [services, setServices] = useState<ServiceStatus[]>([
    { name: 'Backend API', status: 'loading', message: 'Verificando...' },
    { name: 'Base de Datos', status: 'loading', message: 'Verificando...' },
    { name: 'Frontend', status: 'loading', message: 'Verificando...' },
  ]);

  useEffect(() => {
    const testServices = async () => {
      const newServices = [...services];

      // Test Backend API
      try {
        const response = await fetch('http://localhost:8000/api/categories/', {
          credentials: 'include',
        });
        if (response.status === 401) {
          newServices[0] = { name: 'Backend API', status: 'success', message: 'API funcionando (autenticación requerida)' };
        } else if (response.ok) {
          newServices[0] = { name: 'Backend API', status: 'success', message: 'API funcionando correctamente' };
        } else {
          newServices[0] = { name: 'Backend API', status: 'error', message: `Error ${response.status}` };
        }
      } catch (error) {
        newServices[0] = { name: 'Backend API', status: 'error', message: 'No se puede conectar' };
      }

      // Test Frontend
      try {
        const response = await fetch('http://localhost:3000');
        if (response.ok) {
          newServices[2] = { name: 'Frontend', status: 'success', message: 'Frontend funcionando correctamente' };
        } else {
          newServices[2] = { name: 'Frontend', status: 'error', message: `Error ${response.status}` };
        }
      } catch (error) {
        newServices[2] = { name: 'Frontend', status: 'error', message: 'No se puede conectar' };
      }

      // Test Database (indirecto a través del backend)
      try {
        const response = await fetch('http://localhost:8000/admin/', {
          credentials: 'include',
        });
        if (response.ok) {
          newServices[1] = { name: 'Base de Datos', status: 'success', message: 'Base de datos funcionando' };
        } else {
          newServices[1] = { name: 'Base de Datos', status: 'error', message: 'Error al conectar' };
        }
      } catch (error) {
        newServices[1] = { name: 'Base de Datos', status: 'error', message: 'No se puede conectar' };
      }

      setServices(newServices);
    };

    testServices();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'loading':
        return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-blue-600';
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Estado de Conexión</h2>
      <div className="space-y-3">
        {services.map((service, index) => (
          <div key={index} className="flex items-center justify-between p-3 border rounded">
            <div className="flex items-center space-x-3">
              {getStatusIcon(service.status)}
              <div>
                <h3 className="font-medium">{service.name}</h3>
                <p className={`text-sm ${getStatusColor(service.status)}`}>
                  {service.message}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 p-4 bg-gray-50 rounded">
        <h3 className="font-medium mb-2">URLs de Acceso:</h3>
        <div className="space-y-1 text-sm">
          <p><strong>Frontend:</strong> <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">http://localhost:3000</a></p>
          <p><strong>Backend Admin:</strong> <a href="http://localhost:8000/admin/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">http://localhost:8000/admin/</a></p>
          <p><strong>API:</strong> <a href="http://localhost:8000/api/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">http://localhost:8000/api/</a></p>
        </div>
      </div>
    </div>
  );
}
