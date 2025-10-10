'use client';

import { useState } from 'react';
import { Save, Plus } from 'lucide-react';
import Modal from './Modal';

interface CreateCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, description: string) => Promise<void>;
}

export default function CreateCategoryModal({
  isOpen,
  onClose,
  onSave
}: CreateCategoryModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('El nombre de la categoría es requerido');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSave(name.trim(), description.trim());
      onClose();
      // Reset form
      setName('');
      setDescription('');
    } catch (err: any) {
      setError(err.message || 'Error al crear la categoría');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Crear Nueva Categoría"
      size="md"
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="categoryName" className="block text-sm font-medium text-gray-700 mb-1">
            Nombre de la Categoría *
          </label>
          <input
            type="text"
            id="categoryName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input w-full"
            placeholder="Ej: Blusas, Pantalones, Vestidos..."
            maxLength={50}
          />
        </div>

        <div>
          <label htmlFor="categoryDescription" className="block text-sm font-medium text-gray-700 mb-1">
            Descripción
          </label>
          <textarea
            id="categoryDescription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="input w-full"
            placeholder="Descripción opcional de la categoría..."
            maxLength={200}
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
                Crear Categoría
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
} 