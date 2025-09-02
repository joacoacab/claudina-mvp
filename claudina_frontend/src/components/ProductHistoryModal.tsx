'use client';

import { useState, useEffect } from 'react';
import { Calendar, Package, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import Modal from './Modal';

interface HistoryEntry {
  id: number;
  type: 'stock_adjustment' | 'sale' | 'purchase' | 'status_change';
  description: string;
  date: string;
  quantity?: number;
  previous_stock?: number;
  new_stock?: number;
  user?: string;
}

interface ProductHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  productId: string;
}

export default function ProductHistoryModal({
  isOpen,
  onClose,
  productName,
  productId
}: ProductHistoryModalProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Datos de ejemplo para el historial
  const mockHistory: HistoryEntry[] = [
    {
      id: 1,
      type: 'stock_adjustment',
      description: 'Ajuste de inventario - Corrección de conteo',
      date: '2025-08-17T10:30:00Z',
      quantity: 5,
      previous_stock: 10,
      new_stock: 15,
      user: 'admin'
    },
    {
      id: 2,
      type: 'sale',
      description: 'Venta - Pedido #1234',
      date: '2025-08-16T14:20:00Z',
      quantity: -2,
      previous_stock: 12,
      new_stock: 10,
      user: 'operador'
    },
    {
      id: 3,
      type: 'purchase',
      description: 'Compra de stock - Proveedor ABC',
      date: '2025-08-15T09:15:00Z',
      quantity: 20,
      previous_stock: 0,
      new_stock: 20,
      user: 'admin'
    },
    {
      id: 4,
      type: 'status_change',
      description: 'Producto activado',
      date: '2025-08-14T16:45:00Z',
      user: 'admin'
    }
  ];

  useEffect(() => {
    if (isOpen) {
      // Simular carga de datos
      setTimeout(() => {
        setHistory(mockHistory);
        setLoading(false);
      }, 500);
    }
  }, [isOpen]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'stock_adjustment':
        return <Package className="h-4 w-4" />;
      case 'sale':
        return <TrendingUp className="h-4 w-4" />;
      case 'purchase':
        return <CheckCircle className="h-4 w-4" />;
      case 'status_change':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'stock_adjustment':
        return 'text-blue-600 bg-blue-100';
      case 'sale':
        return 'text-green-600 bg-green-100';
      case 'purchase':
        return 'text-purple-600 bg-purple-100';
      case 'status_change':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'stock_adjustment':
        return 'Ajuste de Stock';
      case 'sale':
        return 'Venta';
      case 'purchase':
        return 'Compra';
      case 'status_change':
        return 'Cambio de Estado';
      default:
        return 'Otro';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('es-AR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Historial - ${productName}`}
      size="lg"
    >
      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-claudina-primary"></div>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No hay historial disponible para este producto</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((entry) => (
              <div key={entry.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${getTypeColor(entry.type)}`}>
                      {getTypeIcon(entry.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900">
                          {getTypeLabel(entry.type)}
                        </span>
                        {entry.quantity && (
                          <span className={`text-sm font-medium ${
                            entry.quantity > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {entry.quantity > 0 ? '+' : ''}{entry.quantity}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{entry.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {formatDate(entry.date)}
                        </span>
                        {entry.user && (
                          <span>Por: {entry.user}</span>
                        )}
                      </div>
                      {entry.previous_stock !== undefined && entry.new_stock !== undefined && (
                        <div className="mt-2 text-xs text-gray-500">
                          Stock: {entry.previous_stock} → {entry.new_stock}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
} 