'use client';

import { useState } from 'react';
import { Save, X } from 'lucide-react';
import Modal from './Modal';

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  currentStock: number;
  onSave: (adjustment: number, reason: string) => Promise<void>;
}

export default function StockAdjustmentModal({
  isOpen,
  onClose,
  productName,
  currentStock,
  onSave
}: StockAdjustmentModalProps) {
  const [adjustment, setAdjustment] = useState<number>(0);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!reason.trim()) {
      setError('Debe especificar una razón para el ajuste');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSave(adjustment, reason);
      onClose();
      // Reset form
      setAdjustment(0);
      setReason('');
    } catch (err: any) {
      setError(err.message || 'Error al guardar el ajuste');
    } finally {
      setLoading(false);
    }
  };

  const newStock = currentStock + adjustment;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ajustar Stock"
      size="md"
    >
      <div className="space-y-6">
        {/* Información del producto */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-medium text-gray-900 mb-2">{productName}</h3>
          <p className="text-sm text-gray-600">
            Stock actual: <span className="font-medium">{currentStock} unidades</span>
          </p>
        </div>

        {/* Formulario de ajuste */}
        <div className="space-y-4">
          <div>
            <label htmlFor="adjustment" className="block text-sm font-medium text-gray-700 mb-1">
              Ajuste de stock
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                id="adjustment"
                value={adjustment}
                onChange={(e) => setAdjustment(Number(e.target.value))}
                className="input flex-1"
                placeholder="0"
              />
              <span className="text-sm text-gray-500">unidades</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Use números negativos para reducir stock, positivos para aumentar
            </p>
          </div>

          <div>
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
              Razón del ajuste *
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="input w-full"
              placeholder="Ej: Corrección de inventario, devolución de cliente, etc."
            />
          </div>

          {/* Resumen */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Resumen del ajuste</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Stock actual:</span>
                <span className="font-medium">{currentStock}</span>
              </div>
              <div className="flex justify-between">
                <span>Ajuste:</span>
                <span className={`font-medium ${adjustment >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {adjustment >= 0 ? '+' : ''}{adjustment}
                </span>
              </div>
              <div className="flex justify-between border-t pt-1">
                <span className="font-medium">Nuevo stock:</span>
                <span className={`font-bold ${newStock < 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {newStock}
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Botones */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-outline"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn btn-primary flex items-center"
            disabled={loading || newStock < 0}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Guardar Ajuste
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
} 