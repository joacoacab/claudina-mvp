'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Eye, 
  Edit,
  Search,
  Filter,
  Package
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency } from '@/lib/utils';

export default function ProductsPage() {
  const router = useRouter();
  const [products] = useState([
    {
      id: 1,
      name: 'Blusa de Algodón XL',
      description: 'Blusa cómoda para talles grandes',
      price: 8500,
      stock: 15,
      category: 'Blusas',
      sizes: ['XL', 'XXL', 'XXXL'],
      colors: ['Azul', 'Negro', 'Blanco'],
    },
    {
      id: 2,
      name: 'Pantalón Jean XXL',
      description: 'Jean elástico para talles especiales',
      price: 12000,
      stock: 8,
      category: 'Pantalones',
      sizes: ['XXL', 'XXXL'],
      colors: ['Azul', 'Negro'],
    },
    {
      id: 3,
      name: 'Vestido de Verano XL',
      description: 'Vestido fresco y cómodo',
      price: 9500,
      stock: 3,
      category: 'Vestidos',
      sizes: ['XL', 'XXL'],
      colors: ['Floral', 'Azul', 'Rosa'],
    },
    {
      id: 4,
      name: 'Camisa Formal XXL',
      description: 'Camisa elegante para ocasiones especiales',
      price: 11000,
      stock: 12,
      category: 'Camisas',
      sizes: ['XXL', 'XXXL'],
      colors: ['Blanco', 'Azul', 'Rosa'],
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesStock = stockFilter === 'all' || 
                        (stockFilter === 'low' && product.stock <= 5) ||
                        (stockFilter === 'out' && product.stock === 0);
    return matchesSearch && matchesCategory && matchesStock;
  });

  function getStockStatus(stock: number) {
    if (stock === 0) return { text: 'Sin stock', color: 'bg-red-100 text-red-800' };
    if (stock <= 5) return { text: 'Stock bajo', color: 'bg-yellow-100 text-yellow-800' };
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

        {/* Lista de Productos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const stockStatus = getStockStatus(product.stock);
            return (
              <div key={product.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-500">{product.category}</p>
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
                    <span className="font-medium">{product.stock} unidades</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Talles:</span>
                    <span className="font-medium">{product.sizes.join(', ')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Colores:</span>
                    <span className="font-medium">{product.colors.join(', ')}</span>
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

        {filteredProducts.length === 0 && (
          <div className="card text-center py-8">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron productos</p>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
} 