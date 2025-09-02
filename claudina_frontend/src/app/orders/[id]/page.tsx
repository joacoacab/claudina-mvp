'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Download, 
  Edit, 
  Printer,
  Package,
  User,
  Calendar,
  DollarSign,
  Loader2
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useOrders } from '@/hooks/useOrders';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id;
  const { fetchOrder } = useOrders();
  
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        const orderData = await fetchOrder(Number(orderId));
        setOrder(orderData);
      } catch (err: any) {
        setError(err.message || 'Error al cargar el pedido');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      loadOrder();
    }
  }, [orderId, fetchOrder]);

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

  const handleDownloadPDF = () => {
    if (order) {
      window.open(`http://localhost:8000/orders/pdf/${order.id}/download/`, '_blank');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleEdit = () => {
    // TODO: Implementar edición
    alert('Función de edición en desarrollo');
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-claudina-primary" />
          <span className="ml-2 text-gray-600">Cargando pedido...</span>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !order) {
    return (
      <ProtectedRoute>
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error || 'Pedido no encontrado'}</p>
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
              Pedido #{order.order_number}
            </h1>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleEdit}
              className="btn btn-outline flex items-center"
            >
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </button>
            <button
              onClick={handleDownloadPDF}
              className="btn btn-secondary flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              Descargar PDF
            </button>
            <button
              onClick={handlePrint}
              className="btn btn-primary flex items-center"
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </button>
          </div>
        </div>

        {/* Información del Pedido */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Detalles del Pedido */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Detalles del Pedido
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Package className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Número</p>
                    <p className="font-medium">{order.order_number}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Fecha</p>
                    <p className="font-medium">{formatDate(order.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div>
                    <p className="text-sm text-gray-500">Estado</p>
                    <span className={`badge ${getOrderStatusColor(order.status)}`}>
                      {getOrderStatusText(order.status)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="font-medium">{formatCurrency(order.total_amount)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Productos */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Productos ({order.items.length})
              </h2>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">
                          {item.variant?.product?.name || 'Producto no disponible'}
                        </h3>
                        <div className="flex space-x-4 mt-2 text-sm text-gray-500">
                          <span>Talle: {item.variant?.size?.name || 'N/A'}</span>
                          <span>Color: {item.variant?.color?.name || 'N/A'}</span>
                          <span>Cantidad: {item.quantity}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(item.unit_price)}</p>
                        <p className="text-sm text-gray-500">
                          Subtotal: {formatCurrency(item.total_price)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Información del Cliente */}
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Cliente
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500">Nombre</p>
                  <p className="font-medium">{order.customer.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Teléfono</p>
                  <p className="font-medium">{order.customer.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{order.customer.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Dirección</p>
                  <p className="font-medium">{order.customer.address}</p>
                </div>
              </div>
            </div>

            {/* Resumen */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Resumen
              </h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatCurrency(order.total_amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Envío</span>
                  <span>Gratis</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatCurrency(order.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
} 