'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Edit, 
  Package,
  Tag,
  Palette,
  Ruler,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import StockAdjustmentModal from '@/components/StockAdjustmentModal';
import ProductHistoryModal from '@/components/ProductHistoryModal';
import { formatCurrency } from '@/lib/utils';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id;

  // Estados para los modales
  const [showStockModal, setShowStockModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Datos de ejemplo del producto
  const [product] = useState({
    id: productId,
    name: 'Blusa de Algodón XL',
    description: 'Blusa cómoda y elegante para talles grandes, confeccionada en 100% algodón. Perfecta para uso diario y ocasiones especiales.',
    price: 8500,
    stock: 15,
    category: 'Blusas',
    sizes: ['XL', 'XXL', 'XXXL'],
    colors: ['Azul', 'Negro', 'Blanco', 'Rosa'],
    created_at: '2025-08-01T10:00:00Z',
    updated_at: '2025-08-04T15:30:00Z',
    image_url: null, // TODO: Implementar imágenes
    is_active: true
  });

  const handleEdit = () => {
    router.push(`/products/${productId}/edit`);
  };

  const handleAdjustStock = () => {
    setShowStockModal(true);
  };

  const handleViewHistory = () => {
    setShowHistoryModal(true);
  };

  const handleStockAdjustment = async (adjustment: number, reason: string) => {
    // TODO: Implementar llamada a la API para ajustar stock
    console.log('Ajustando stock:', { adjustment, reason, productId });
    
    // Simular llamada a API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Actualizar el stock localmente (en una implementación real, esto vendría de la API)
    // setProduct(prev => ({ ...prev, stock: prev.stock + adjustment }));
    
    alert(`Stock ajustado: ${adjustment > 0 ? '+' : ''}${adjustment} unidades\nRazón: ${reason}`);
  };

  function getStockStatus(stock: number) {
    if (stock === 0) return { text: 'Sin stock', color: 'bg-red-100 text-red-800', icon: AlertTriangle };
    if (stock <= 5) return { text: 'Stock bajo', color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle };
    return { text: 'En stock', color: 'bg-green-100 text-green-800', icon: Package };
  }

  const stockStatus = getStockStatus(product.stock);
  const StockIcon = stockStatus.icon;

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
              {product.name}
            </h1>
          </div>
          <button
            onClick={handleEdit}
            className="btn btn-primary flex items-center"
          >
            <Edit className="h-4 w-4 mr-2" />
            Editar Producto
          </button>
        </div>

        {/* Información del Producto */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Detalles del Producto */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información Básica */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Información del Producto
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Descripción</p>
                  <p className="text-gray-900">{product.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Categoría</p>
                    <p className="font-medium">{product.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Precio</p>
                    <p className="font-medium text-lg">{formatCurrency(product.price)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stock y Variantes */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Stock y Variantes
              </h2>
              <div className="space-y-6">
                {/* Estado del Stock */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <StockIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Estado del Stock</p>
                      <p className="text-sm text-gray-500">{product.stock} unidades disponibles</p>
                    </div>
                  </div>
                  <span className={`badge ${stockStatus.color}`}>
                    {stockStatus.text}
                  </span>
                </div>

                {/* Talles Disponibles */}
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <Ruler className="h-4 w-4 text-gray-400" />
                    <h3 className="font-medium">Talles Disponibles</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <span
                        key={size}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Colores Disponibles */}
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <Palette className="h-4 w-4 text-gray-400" />
                    <h3 className="font-medium">Colores Disponibles</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <span
                        key={color}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {color}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Historial */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Historial del Producto
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Creado</span>
                  <span className="font-medium">04/08/2025</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Última actualización</span>
                  <span className="font-medium">04/08/2025</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Estado</span>
                  <span className={`badge ${product.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {product.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Panel Lateral */}
          <div className="space-y-6">
            {/* Imagen del Producto */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Imagen del Producto
              </h2>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <Package className="h-16 w-16 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 mt-2 text-center">
                Sin imagen disponible
              </p>
            </div>

            {/* Estadísticas Rápidas */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Estadísticas
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-500">Ventas del mes</span>
                  </div>
                  <span className="font-medium">12 unidades</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Tag className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-500">Precio promedio</span>
                  </div>
                  <span className="font-medium">{formatCurrency(product.price)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Package className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-500">Stock actual</span>
                  </div>
                  <span className="font-medium">{product.stock} unidades</span>
                </div>
              </div>
            </div>

            {/* Acciones Rápidas */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Acciones
              </h2>
              <div className="space-y-2">
                <button onClick={handleEdit} className="btn btn-outline w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Producto
                </button>
                <button onClick={handleAdjustStock} className="btn btn-secondary w-full">
                  <Package className="h-4 w-4 mr-2" />
                  Ajustar Stock
                </button>
                <button onClick={handleViewHistory} className="btn btn-outline w-full">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Ver Historial
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modales */}
        <StockAdjustmentModal
          isOpen={showStockModal}
          onClose={() => setShowStockModal(false)}
          productName={product.name}
          currentStock={product.stock}
          onSave={handleStockAdjustment}
        />
        <ProductHistoryModal
          isOpen={showHistoryModal}
          onClose={() => setShowHistoryModal(false)}
          productName={product.name}
          productId={productId as string}
        />
      </div>
    </ProtectedRoute>
  );
} 