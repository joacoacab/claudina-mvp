'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Edit, 
  User,
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
  DollarSign,
  Calendar,
  TrendingUp,
  Loader2
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useCustomers } from '@/hooks/useCustomers';

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const customerId = params.id;
  const { fetchCustomer } = useCustomers();
  
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        setLoading(true);
        const customerData = await fetchCustomer(Number(customerId));
        setCustomer(customerData);
      } catch (err: any) {
        setError(err.message || 'Error al cargar el cliente');
      } finally {
        setLoading(false);
      }
    };

    if (customerId) {
      loadCustomer();
    }
  }, [customerId, fetchCustomer]);

  function getOrderStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      pending: 'Pendiente',
      confirmed: 'Confirmado',
      in_preparation: 'En preparación',
      ready: 'Listo',
      delivered: 'Entregado',
      cancelled: 'Cancelado',
    };
    return statusMap[status] || status;
  }

  function getOrderStatusColor(status: string): string {
    const colorMap: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      in_preparation: 'bg-orange-100 text-orange-800',
      ready: 'bg-green-100 text-green-800',
      delivered: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colorMap[status] || 'bg-gray-100 text-gray-800';
  }

  const handleEdit = () => {
    router.push(`/customers/${customerId}/edit`);
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-claudina-primary" />
          <span className="ml-2 text-gray-600">Cargando cliente...</span>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !customer) {
    return (
      <ProtectedRoute>
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error || 'Cliente no encontrado'}</p>
          <button 
            onClick={() => router.back()}
            className="btn btn-outline"
          >
            Volver
          </button>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.back()}
              className="btn btn-outline flex items-center"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {customer.name}
            </h1>
          </div>
          <button
            onClick={handleEdit}
            className="btn btn-primary flex items-center"
          >
            <Edit className="h-4 w-4 mr-2" />
            Editar Cliente
          </button>
        </div>

        {/* Información del Cliente */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Detalles del Cliente */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información de Contacto */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Información de Contacto
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Teléfono</p>
                    <p className="font-medium">{customer.phone}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{customer.email}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 md:col-span-2">
                  <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Dirección</p>
                    <p className="font-medium">{customer.address}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Información Adicional */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Información Adicional
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Cliente desde</span>
                  <span className="font-medium">{formatDate(customer.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Estado</span>
                  <span className={`badge ${customer.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {customer.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                {customer.notes && (
                  <div>
                    <span className="text-gray-500">Notas</span>
                    <p className="text-sm mt-1">{customer.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Historial de Pedidos */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Historial de Pedidos
              </h2>
              <div className="text-center py-8 text-gray-500">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No hay pedidos registrados para este cliente</p>
                <button 
                  onClick={() => alert('Función de nuevo pedido en desarrollo')}
                  className="btn btn-primary mt-4"
                >
                  Crear primer pedido
                </button>
              </div>
            </div>
          </div>

          {/* Panel Lateral */}
          <div className="space-y-6">
            {/* Acciones Rápidas */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Acciones
              </h2>
              <div className="space-y-2">
                <button 
                  onClick={() => router.push(`/customers/${customerId}/edit`)}
                  className="btn btn-outline w-full"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Cliente
                </button>
                <button 
                  onClick={() => alert('Función de nuevo pedido en desarrollo')}
                  className="btn btn-primary w-full"
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Nuevo Pedido
                </button>
                <button 
                  onClick={() => alert('Función de email en desarrollo')}
                  className="btn btn-secondary w-full"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Enviar Email
                </button>
              </div>
            </div>


          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
} 