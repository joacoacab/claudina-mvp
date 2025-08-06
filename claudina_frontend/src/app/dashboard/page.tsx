'use client';

import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Package, 
  TrendingUp, 
  AlertTriangle,
  Plus,
  Eye
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    pendingOrders: 5,
    lowStockProducts: 3,
    monthlySales: 125000,
  });
  const [recentOrders, setRecentOrders] = useState([
    {
      id: 1,
      order_number: 'ORD-001',
      customer: { name: 'María González' },
      status: 'pending',
      total_amount: 45000,
      created_at: '2025-08-04T10:30:00Z',
    },
    {
      id: 2,
      order_number: 'ORD-002',
      customer: { name: 'Juan Pérez' },
      status: 'confirmed',
      total_amount: 32000,
      created_at: '2025-08-04T09:15:00Z',
    },
    {
      id: 3,
      order_number: 'ORD-003',
      customer: { name: 'Ana López' },
      status: 'delivered',
      total_amount: 28000,
      created_at: '2025-08-03T16:45:00Z',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="space-y-6">
          <div className="loading h-8 w-64"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card">
                <div className="loading h-4 w-24 mb-2"></div>
                <div className="loading h-8 w-16"></div>
              </div>
            ))}
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <button 
            onClick={() => window.location.href = '/orders/new'}
            className="btn btn-primary flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Pedido
          </button>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ShoppingBag className="h-8 w-8 text-claudina-primary" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pedidos Pendientes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingOrders}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-8 w-8 text-yellow-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Stock Bajo</p>
                <p className="text-2xl font-bold text-gray-900">{stats.lowStockProducts}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Ventas del Mes</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.monthlySales)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pedidos Recientes */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Pedidos Recientes</h2>
            <a href="/orders" className="text-claudina-primary hover:text-claudina-primary/80 text-sm font-medium">
              Ver todos
            </a>
          </div>
          
          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Cliente</th>
                    <th>Estado</th>
                    <th>Total</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="font-medium">{order.order_number}</td>
                      <td>{order.customer.name}</td>
                      <td>
                        <span className={`badge ${getOrderStatusColor(order.status)}`}>
                          {getOrderStatusText(order.status)}
                        </span>
                      </td>
                      <td className="font-medium">{formatCurrency(order.total_amount)}</td>
                      <td>{formatDate(order.created_at)}</td>
                      <td>
                        <div className="flex space-x-2">
                          <a
                            href={`/orders/${order.id}`}
                            className="text-claudina-primary hover:text-claudina-primary/80"
                          >
                            <Eye className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No hay pedidos recientes</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

// Funciones auxiliares (deberían estar en utils)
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