'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Package, Clock, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

interface TrackingEvent {
  id: number;
  status: string;
  notes: string;
  created_at: string;
  created_by?: string;
}

interface Order {
  id: number;
  order_number: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  status: string;
  total_amount: number;
  tracking_code: string;
  created_at: string;
  items: Array<{
    id: number;
    product_variant: {
      product: {
        name: string;
      };
      size: {
        name: string;
      };
      color: {
        name: string;
      };
    };
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
  tracking_events: TrackingEvent[];
}

const statusConfig = {
  'pending': { 
    label: 'Pendiente', 
    icon: Clock, 
    color: 'text-yellow-600 bg-yellow-100' 
  },
  'confirmed': { 
    label: 'Confirmado', 
    icon: CheckCircle, 
    color: 'text-blue-600 bg-blue-100' 
  },
  'processing': { 
    label: 'En Proceso', 
    icon: Package, 
    color: 'text-purple-600 bg-purple-100' 
  },
  'shipped': { 
    label: 'Enviado', 
    icon: Package, 
    color: 'text-indigo-600 bg-indigo-100' 
  },
  'delivered': { 
    label: 'Entregado', 
    icon: CheckCircle, 
    color: 'text-green-600 bg-green-100' 
  },
  'cancelled': { 
    label: 'Cancelado', 
    icon: XCircle, 
    color: 'text-red-600 bg-red-100' 
  }
};

export default function SeguimientoPage() {
  const searchParams = useSearchParams();
  const trackingCode = searchParams.get('codigo');
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchOrder = async () => {
    if (!trackingCode) {
      setError('Código de seguimiento requerido');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8000/api/public/orders/tracking/${trackingCode}/`);
      
      if (response.ok) {
        const data = await response.json();
        setOrder(data);
        setError(null);
        setLastUpdate(new Date());
      } else {
        setError('Pedido no encontrado');
      }
    } catch (err) {
      setError('Error al cargar el pedido');
      console.error('Error fetching order:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    
    // Auto-refresh cada 30 segundos
    const interval = setInterval(fetchOrder, 30000);
    return () => clearInterval(interval);
  }, [trackingCode]);

  const getStatusConfig = (status: string) => {
    return statusConfig[status as keyof typeof statusConfig] || {
      label: status,
      icon: AlertCircle,
      color: 'text-gray-600 bg-gray-100'
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-claudina-primary mx-auto mb-4" />
          <p className="text-gray-600">Cargando información del pedido...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Pedido no encontrado</h1>
          <p className="text-gray-600 mb-6">
            {error || 'El código de seguimiento no es válido'}
          </p>
          <a
            href="/cliente"
            className="inline-flex items-center px-4 py-2 bg-claudina-primary text-white rounded-lg hover:bg-claudina-primary/90"
          >
            Volver al catálogo
          </a>
        </div>
      </div>
    );
  }

  const currentStatusConfig = getStatusConfig(order.status);
  const StatusIcon = currentStatusConfig.icon;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-claudina-primary" />
              <h1 className="ml-2 text-xl font-bold text-gray-900">Seguimiento de Pedido</h1>
            </div>
            <div className="text-sm text-gray-500">
              Última actualización: {lastUpdate.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Order Info Card */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Pedido #{order.order_number}</h2>
              <p className="text-gray-600">Código de seguimiento: {order.tracking_code}</p>
            </div>
            <div className={`px-3 py-1 rounded-full flex items-center ${currentStatusConfig.color}`}>
              <StatusIcon className="h-4 w-4 mr-2" />
              <span className="font-medium">{currentStatusConfig.label}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Cliente:</p>
              <p className="font-medium">{order.customer.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Total:</p>
              <p className="font-medium text-lg">{formatCurrency(order.total_amount)}</p>
            </div>
            <div>
              <p className="text-gray-500">Fecha de pedido:</p>
              <p className="font-medium">{formatDate(order.created_at)}</p>
            </div>
            <div>
              <p className="text-gray-500">Email:</p>
              <p className="font-medium">{order.customer.email}</p>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Productos</h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">{item.product_variant.product.name}</p>
                  <p className="text-sm text-gray-600">
                    {item.product_variant.size.name} - {item.product_variant.color.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{item.quantity} x {formatCurrency(item.unit_price)}</p>
                  <p className="text-sm text-gray-600">{formatCurrency(item.total_price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tracking Timeline */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Historial de Seguimiento</h3>
          
          {order.tracking_events && order.tracking_events.length > 0 ? (
            <div className="space-y-4">
              {order.tracking_events.map((event, index) => {
                const eventStatusConfig = getStatusConfig(event.status);
                const EventIcon = eventStatusConfig.icon;
                
                return (
                  <div key={event.id} className="flex items-start space-x-4">
                    <div className={`p-2 rounded-full ${eventStatusConfig.color}`}>
                      <EventIcon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900">{eventStatusConfig.label}</p>
                          {event.notes && (
                            <p className="text-sm text-gray-600 mt-1">{event.notes}</p>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          {formatDate(event.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No hay eventos de seguimiento aún</p>
            </div>
          )}
        </div>

        {/* Contact Info */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">
            ¿Tienes alguna pregunta sobre tu pedido?
          </p>
          <div className="flex justify-center space-x-6">
            <a
              href={`https://wa.me/5491112345678?text=Hola, tengo una consulta sobre mi pedido ${order.order_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Package className="h-4 w-4 mr-2" />
              Contactar por WhatsApp
            </a>
            <a
              href={`mailto:info@claudina.com?subject=Consulta sobre pedido ${order.order_number}`}
              className="inline-flex items-center px-4 py-2 bg-claudina-primary text-white rounded-lg hover:bg-claudina-primary/90"
            >
              <Package className="h-4 w-4 mr-2" />
              Enviar Email
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
