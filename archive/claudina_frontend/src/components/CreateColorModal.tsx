'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import Modal from './Modal';

interface CreateColorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, hexCode?: string) => Promise<void>;
}

export default function CreateColorModal({
  isOpen,
  onClose,
  onSave
}: CreateColorModalProps) {
  const [name, setName] = useState('');
  const [hexCode, setHexCode] = useState('#000000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('El nombre del color es requerido');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSave(name.trim(), hexCode);
      onClose();
      // Reset form
      setName('');
      setHexCode('#000000');
    } catch (err: any) {
      setError(err.message || 'Error al crear el color');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Crear Nuevo Color"
      size="sm"
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="colorName" className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del Color *
          </label>
          <input
            type="text"
            id="colorName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input w-full"
            placeholder="Ej: Azul Marino, Rojo Carmesí..."
            maxLength={30}
          />
        </div>

        <div>
          <label htmlFor="colorHex" className="block text-sm font-medium text-gray-700 mb-1">
            Código de Color
          </label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              id="colorHex"
              value={hexCode}
              onChange={(e) => setHexCode(e.target.value)}
              className="w-12 h-12 rounded border border-gray-300 cursor-pointer"
            />
            <input
              type="text"
              value={hexCode}
              onChange={(e) => setHexCode(e.target.value)}
              className="input flex-1"
              placeholder="#000000"
              pattern="^#[0-9A-Fa-f]{6}$"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Selecciona un color o ingresa el código hexadecimal
          </p>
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
                Crear Color
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
} 