'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Eye, 
  Edit,
  Search,
  Filter,
  Package,
  Loader2
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency } from '@/lib/utils';
import { useProducts } from '@/hooks/useProducts';

export default function ProductsPage() {
  const router = useRouter();
  const { products, loading, error, fetchProducts } = useProducts();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category?.name === categoryFilter;
    
    // Calcular stock total del producto
    const totalStock = product.variants?.reduce((sum, variant) => sum + variant.stock, 0) || 0;
    const matchesStock = stockFilter === 'all' || 
                        (stockFilter === 'low' && totalStock <= 5) ||
                        (stockFilter === 'out' && totalStock === 0);
    return matchesSearch && matchesCategory && matchesStock;
  });

  function getStockStatus(product: any) {
    const totalStock = product.variants?.reduce((sum: number, variant: any) => sum + variant.stock, 0) || 0;
    if (totalStock === 0) return { text: 'Sin stock', color: 'bg-red-100 text-red-800' };
    if (totalStock <= 5) return { text: 'Stock bajo', color: 'bg-yellow-100 text-yellow-800' };
    return { text: 'En stock', color: 'bg-green-100 text-green-800' };
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
          <button 
            onClick={() => window.location.href = '/products/new'}
            className="btn btn-primary flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Producto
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
                  placeholder="Buscar productos..."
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
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">Todas las categorías</option>
                <option value="Blusas">Blusas</option>
                <option value="Pantalones">Pantalones</option>
                <option value="Vestidos">Vestidos</option>
                <option value="Camisas">Camisas</option>
              </select>
              <select
                className="input"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
              >
                <option value="all">Todo el stock</option>
                <option value="low">Stock bajo</option>
                <option value="out">Sin stock</option>
              </select>
            </div>
          </div>
        </div>

        {/* Estados de carga y error */}
        {loading && (
          <div className="card">
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-claudina-primary" />
              <span className="ml-2 text-gray-600">Cargando productos...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="card">
            <div className="text-center py-8">
              <p className="text-red-600 mb-4">{error}</p>
              <button 
                onClick={() => fetchProducts()}
                className="btn btn-outline"
              >
                Reintentar
              </button>
            </div>
          </div>
        )}

        {/* Lista de Productos */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const stockStatus = getStockStatus(product);
              const totalStock = product.variants?.reduce((sum: number, variant: any) => sum + variant.stock, 0) || 0;
              const sizes = [...new Set(product.variants?.map((v: any) => v.size.name) || [])];
              const colors = [...new Set(product.variants?.map((v: any) => v.color.name) || [])];
              
              return (
                <div key={product.id} className="card">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{product.name}</h3>
                      <p className="text-sm text-gray-500">{product.category?.name}</p>
                    </div>
                    <span className={`badge ${stockStatus.color}`}>
                      {stockStatus.text}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4">{product.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Precio:</span>
                      <span className="font-medium">{formatCurrency(product.price)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Stock:</span>
                      <span className="font-medium">{totalStock} unidades</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Talles:</span>
                      <span className="font-medium">{sizes.join(', ')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Colores:</span>
                      <span className="font-medium">{colors.join(', ')}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => router.push(`/products/${product.id}`)}
                      className="btn btn-secondary flex-1 flex items-center justify-center"
                      title="Ver detalle"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Ver
                    </button>
                    <button
                      onClick={() => router.push(`/products/${product.id}/edit`)}
                      className="btn btn-outline flex-1 flex items-center justify-center"
                      title="Editar"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Editar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="card text-center py-8">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron productos</p>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
} 