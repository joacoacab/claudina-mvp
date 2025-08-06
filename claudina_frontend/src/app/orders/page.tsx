'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Eye, 
  Download,
  Search,
  Filter
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function OrdersPage() {
  const router = useRouter();
  const [orders] = useState([
    {
      id: 1,
      order_number: 'ORD-001',
      customer: { name: 'María González', phone: '11-1234-5678' },
      status: 'pending',
      total_amount: 45000,
      created_at: '2025-08-04T10:30:00Z',
      items_count: 3,
    },
    {
      id: 2,
      order_number: 'ORD-002',
      customer: { name: 'Juan Pérez', phone: '11-2345-6789' },
      status: 'confirmed',
      total_amount: 32000,
      created_at: '2025-08-04T09:15:00Z',
      items_count: 2,
    },
    {
      id: 3,
      order_number: 'ORD-003',
      customer: { name: 'Ana López', phone: '11-3456-7890' },
      status: 'delivered',
      total_amount: 28000,
      created_at: '2025-08-03T16:45:00Z',
      items_count: 4,
    },
    {
      id: 4,
      order_number: 'ORD-004',
      customer: { name: 'Carlos Rodríguez', phone: '11-4567-8901' },
      status: 'in_preparation',
      total_amount: 55000,
      created_at: '2025-08-03T14:20:00Z',
      items_count: 5,
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.order_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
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

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <button 
            onClick={() => window.location.href = '/orders/new'}
            className="btn btn-primary flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Pedido
          </button>
        </div>

        {/* Filtros */}
        <div className="card">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por cliente o número de pedido..."
                  className="input pl-10 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                className="input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="confirmed">Confirmado</option>
                <option value="in_preparation">En preparación</option>
                <option value="ready">Listo</option>
                <option value="delivered">Entregado</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Pedidos */}
        <div className="card">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Cliente</th>
                  <th>Estado</th>
                  <th>Productos</th>
                  <th>Total</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-medium">{order.order_number}</td>
                    <td>
                      <div>
                        <div className="font-medium">{order.customer.name}</div>
                        <div className="text-sm text-gray-500">{order.customer.phone}</div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getOrderStatusColor(order.status)}`}>
                        {getOrderStatusText(order.status)}
                      </span>
                    </td>
                    <td>{order.items_count} productos</td>
                    <td className="font-medium">{formatCurrency(order.total_amount)}</td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => router.push(`/orders/${order.id}`)}
                          className="text-claudina-primary hover:text-claudina-primary/80"
                          title="Ver detalle"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          className="text-green-600 hover:text-green-700"
                          title="Descargar PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No se encontraron pedidos</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
} 