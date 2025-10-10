'use client';

import { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Users, 
  Package, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  Eye,
  Plus
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useCustomers } from '@/hooks/useCustomers';
import { useProducts } from '@/hooks/useProducts';
import { useOrders } from '@/hooks/useOrders';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const { customers, fetchCustomers } = useCustomers();
  const { products, fetchProducts } = useProducts();
  const { orders, fetchOrders } = useOrders();
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchCustomers(),
          fetchProducts(),
          fetchOrders()
        ]);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [fetchCustomers, fetchProducts, fetchOrders]);

  const getTotalRevenue = () => {
    return orders.reduce((total, order) => total + order.total_amount, 0);
  };

  const getTotalStock = () => {
    return products.reduce((total, product) => {
      const productStock = product.variants?.reduce((sum, variant) => sum + variant.stock, 0) || 0;
      return total + productStock;
    }, 0);
  };

  const getRecentOrders = () => {
    return orders
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
  };

  const getLowStockProducts = () => {
    return products.filter(product => {
      const totalStock = product.variants?.reduce((sum, variant) => sum + variant.stock, 0) || 0;
      return totalStock < 10;
    }).slice(0, 5);
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-claudina-primary"></div>
          <span className="ml-2 text-gray-600">Cargando dashboard...</span>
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
          <div className="flex space-x-2">
            <button
              onClick={() => router.push('/orders/new')}
              className="btn btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Pedido
            </button>
          </div>
        </div>

        {/* Estadísticas principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Total Pedidos</p>
                <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Clientes</p>
                <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Package className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Productos</p>
                <p className="text-2xl font-bold text-gray-900">{products.length}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Ingresos</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(getTotalRevenue())}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pedidos recientes */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Pedidos Recientes</h2>
              <button
                onClick={() => router.push('/orders')}
                className="text-sm text-claudina-primary hover:text-claudina-primary/80"
              >
                Ver todos
              </button>
            </div>
            <div className="space-y-3">
              {getRecentOrders().map((order) => (
                <div key={order.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{order.order_number}</p>
                    <p className="text-sm text-gray-500">{order.customer.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(order.total_amount)}</p>
                    <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
                  </div>
                </div>
              ))}
              {getRecentOrders().length === 0 && (
                <p className="text-gray-500 text-center py-4">No hay pedidos recientes</p>
              )}
            </div>
          </div>

          {/* Productos con bajo stock */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Productos con Bajo Stock</h2>
              <button
                onClick={() => router.push('/products')}
                className="text-sm text-claudina-primary hover:text-claudina-primary/80"
              >
                Ver todos
              </button>
            </div>
            <div className="space-y-3">
              {getLowStockProducts().map((product) => {
                const totalStock = product.variants?.reduce((sum, variant) => sum + variant.stock, 0) || 0;
                return (
                  <div key={product.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.category?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-red-600">{totalStock} unidades</p>
                      <p className="text-sm text-gray-500">Stock bajo</p>
                    </div>
                  </div>
                );
              })}
              {getLowStockProducts().length === 0 && (
                <p className="text-gray-500 text-center py-4">Todos los productos tienen stock suficiente</p>
              )}
            </div>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => router.push('/orders/new')}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-claudina-primary hover:bg-claudina-primary/5 transition-colors"
            >
              <Plus className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="font-medium text-gray-900">Nuevo Pedido</p>
              <p className="text-sm text-gray-500">Crear un nuevo pedido</p>
            </button>

            <button
              onClick={() => router.push('/customers/new')}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-claudina-primary hover:bg-claudina-primary/5 transition-colors"
            >
              <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="font-medium text-gray-900">Nuevo Cliente</p>
              <p className="text-sm text-gray-500">Registrar un nuevo cliente</p>
            </button>

            <button
              onClick={() => router.push('/products')}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-claudina-primary hover:bg-claudina-primary/5 transition-colors"
            >
              <Package className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="font-medium text-gray-900">Gestionar Productos</p>
              <p className="text-sm text-gray-500">Ver y editar productos</p>
            </button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
} 