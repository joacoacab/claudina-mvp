'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import Modal from './Modal';

interface CreateSizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, description?: string) => Promise<void>;
}

export default function CreateSizeModal({
  isOpen,
  onClose,
  onSave
}: CreateSizeModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('El nombre del talle es requerido');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSave(name.trim(), description.trim() || undefined);
      onClose();
      // Reset form
      setName('');
      setDescription('');
    } catch (err: any) {
      setError(err.message || 'Error al crear el talle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Crear Nuevo Talle"
      size="sm"
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="sizeName" className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del Talle *
          </label>
          <input
            type="text"
            id="sizeName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input w-full"
            placeholder="Ej: XL, XXL, XXXL..."
            maxLength={20}
          />
        </div>

        <div>
          <label htmlFor="sizeDescription" className="block text-sm font-medium text-gray-700 mb-1">
            Descripción
          </label>
          <textarea
            id="sizeDescription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="input w-full"
            placeholder="Descripción opcional del talle..."
            maxLength={100}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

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
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creando...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Crear Talle
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
} 