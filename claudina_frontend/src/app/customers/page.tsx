'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Eye, 
  Edit,
  Search,
  Filter,
  Users,
  Phone,
  Mail,
  Loader2
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useCustomers } from '@/hooks/useCustomers';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function CustomersPage() {
  const router = useRouter();
  const { customers, loading, error, fetchCustomers } = useCustomers();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');

  const filteredCustomers = customers
    .filter(customer => 
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'orders':
          return (b.orders_count || 0) - (a.orders_count || 0);
        case 'spent':
          return (b.total_spent || 0) - (a.total_spent || 0);
        case 'last_order':
          return new Date(b.last_order_date || 0).getTime() - new Date(a.last_order_date || 0).getTime();
        default:
          return 0;
      }
    });

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
    }).format(amount);
  }

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <button 
            onClick={() => router.push('/customers/new')}
            className="btn btn-primary flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Cliente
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
                  placeholder="Buscar por nombre, teléfono o email..."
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
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name">Ordenar por nombre</option>
                <option value="orders">Más pedidos</option>
                <option value="spent">Mayor gasto</option>
                <option value="last_order">Último pedido</option>
              </select>
            </div>
          </div>
        </div>

        {/* Estados de carga y error */}
        {loading && (
          <div className="card">
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-claudina-primary" />
              <span className="ml-2 text-gray-600">Cargando clientes...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="card">
            <div className="text-center py-8">
              <p className="text-red-600 mb-4">{error}</p>
              <button 
                onClick={() => fetchCustomers()}
                className="btn btn-outline"
              >
                Reintentar
              </button>
            </div>
          </div>
        )}

        {/* Lista de Clientes */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomers.map((customer) => (
              <div key={customer.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{customer.name}</h3>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <Phone className="h-3 w-3 mr-1" />
                      {customer.phone}
                    </div>
                    {customer.email && (
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <Mail className="h-3 w-3 mr-1" />
                        {customer.email}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Pedidos</div>
                    <div className="text-lg font-bold text-claudina-primary">{customer.orders_count || 0}</div>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  {customer.address && (
                    <div className="text-sm text-gray-600">
                      <strong>Dirección:</strong> {customer.address}
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total gastado:</span>
                    <span className="font-medium">{formatCurrency(customer.total_spent || 0)}</span>
                  </div>
                  {customer.last_order_date && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Último pedido:</span>
                      <span className="font-medium">{formatDate(customer.last_order_date)}</span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => router.push(`/customers/${customer.id}`)}
                    className="btn btn-secondary flex-1 flex items-center justify-center"
                    title="Ver detalle"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Ver
                  </button>
                  <button
                    onClick={() => router.push(`/customers/${customer.id}/edit`)}
                    className="btn btn-outline flex-1 flex items-center justify-center"
                    title="Editar"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && filteredCustomers.length === 0 && (
          <div className="card text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron clientes</p>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
} 