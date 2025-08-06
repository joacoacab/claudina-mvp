'use client';

import { useState } from 'react';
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
  TrendingUp
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const customerId = params.id;

  // Datos de ejemplo del cliente
  const [customer] = useState({
    id: customerId,
    name: 'María González',
    phone: '11-1234-5678',
    email: 'maria.gonzalez@email.com',
    address: 'Av. Corrientes 1234, CABA',
    created_at: '2025-01-15T10:00:00Z',
    total_orders: 5,
    total_spent: 125000,
    last_order: '2025-08-04T10:30:00Z',
    orders: [
      {
        id: 1,
        order_number: 'ORD-001',
        status: 'pending',
        total_amount: 45000,
        created_at: '2025-08-04T10:30:00Z',
        items_count: 3
      },
      {
        id: 2,
        order_number: 'ORD-005',
        status: 'delivered',
        total_amount: 32000,
        created_at: '2025-07-28T14:15:00Z',
        items_count: 2
      },
      {
        id: 3,
        order_number: 'ORD-008',
        status: 'delivered',
        total_amount: 28000,
        created_at: '2025-07-15T09:45:00Z',
        items_count: 4
      }
    ]
  });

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
    // TODO: Implementar edición
    alert('Función de edición en desarrollo');
  };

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

            {/* Estadísticas */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Estadísticas del Cliente
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <ShoppingBag className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-blue-600">{customer.total_orders}</p>
                  <p className="text-sm text-gray-500">Total Pedidos</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <DollarSign className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(customer.total_spent)}</p>
                  <p className="text-sm text-gray-500">Total Gastado</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Calendar className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-purple-600">{formatDate(customer.last_order)}</p>
                  <p className="text-sm text-gray-500">Último Pedido</p>
                </div>
              </div>
            </div>

            {/* Historial de Pedidos */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Historial de Pedidos ({customer.orders.length})
              </h2>
              <div className="space-y-4">
                {customer.orders.map((order) => (
                  <div key={order.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium text-gray-900">
                            {order.order_number}
                          </h3>
                          <span className={`badge ${getOrderStatusColor(order.status)}`}>
                            {getOrderStatusText(order.status)}
                          </span>
                        </div>
                        <div className="flex space-x-4 mt-2 text-sm text-gray-500">
                          <span>{order.items_count} productos</span>
                          <span>{formatDate(order.created_at)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(order.total_amount)}</p>
                        <button
                          onClick={() => window.location.href = `/orders/${order.id}`}
                          className="text-sm text-claudina-primary hover:text-claudina-primary/80"
                        >
                          Ver detalle
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Panel Lateral */}
          <div className="space-y-6">
            {/* Información Adicional */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Información Adicional
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Cliente desde</span>
                  <span className="font-medium">{formatDate(customer.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Promedio por pedido</span>
                  <span className="font-medium">{formatCurrency(customer.total_spent / customer.total_orders)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Última actividad</span>
                  <span className="font-medium">{formatDate(customer.last_order)}</span>
                </div>
              </div>
            </div>

            {/* Acciones Rápidas */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Acciones
              </h2>
              <div className="space-y-2">
                <button className="btn btn-outline w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Cliente
                </button>
                <button className="btn btn-primary w-full">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Nuevo Pedido
                </button>
                <button className="btn btn-secondary w-full">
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