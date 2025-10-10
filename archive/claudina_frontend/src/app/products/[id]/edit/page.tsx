'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, Package, Plus, Trash2 } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useProducts } from '@/hooks/useProducts';

interface ProductVariant {
  id?: number;
  size_id: number;
  color_id: number;
  stock: number;
  price: number;
}

interface ProductFormData {
  name: string;
  description: string;
  category_id: number;
  base_price: number;
  variants: ProductVariant[];
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id;
  const { fetchProduct, updateProduct, categories, sizes, colors, fetchCategories, fetchSizes, fetchColors } = useProducts();
  
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    category_id: 0,
    base_price: 0,
    variants: []
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchCategories(),
          fetchSizes(),
          fetchColors()
        ]);
        
        if (productId) {
          const product = await fetchProduct(Number(productId));
          setFormData({
            name: product.name || '',
            description: product.description || '',
            category_id: product.category?.id || 0,
            base_price: product.base_price || 0,
            variants: product.variants?.map(v => ({
              id: v.id,
              size_id: v.size?.id || 0,
              color_id: v.color?.id || 0,
              stock: v.stock || 0,
              price: v.price || 0
            })) || []
          });
        }
      } catch (err: any) {
        setError(err.message || 'Error al cargar los datos');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [productId, fetchProduct, fetchCategories, fetchSizes, fetchColors]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'base_price' ? Number(value) : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const addVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          size_id: 0,
          color_id: 0,
          stock: 0,
          price: 0
        }
      ]
    }));
  };

  const removeVariant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  const updateVariant = (index: number, field: keyof ProductVariant, value: any) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((variant, i) => 
        i === index ? { ...variant, [field]: value } : variant
      )
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }
    
    if (!formData.category_id) {
      newErrors.category_id = 'Debe seleccionar una categoría';
    }
    
    if (formData.base_price <= 0) {
      newErrors.base_price = 'El precio base debe ser mayor a 0';
    }
    
    if (formData.variants.length === 0) {
      newErrors.variants = 'Debe agregar al menos una variante';
    }
    
    formData.variants.forEach((variant, index) => {
      if (!variant.size_id) {
        newErrors[`variant_${index}_size`] = 'Debe seleccionar un talle';
      }
      if (!variant.color_id) {
        newErrors[`variant_${index}_color`] = 'Debe seleccionar un color';
      }
      if (variant.stock < 0) {
        newErrors[`variant_${index}_stock`] = 'El stock no puede ser negativo';
      }
      if (variant.price <= 0) {
        newErrors[`variant_${index}_price`] = 'El precio debe ser mayor a 0';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setSaving(true);
      await updateProduct(Number(productId), formData);
      alert('Producto actualizado exitosamente');
      router.push(`/products/${productId}`);
    } catch (error: any) {
      alert(`Error al actualizar producto: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-claudina-primary"></div>
          <span className="ml-2 text-gray-600">Cargando producto...</span>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Editar Producto</h1>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información básica */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Package className="h-5 w-5 mr-2" />
              Información del Producto
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del producto *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`input w-full ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="Ej: Blusa de Algodón"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-1">
                  Categoría *
                </label>
                <select
                  id="category_id"
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className={`input w-full ${errors.category_id ? 'border-red-500' : ''}`}
                >
                  <option value="">Seleccionar categoría</option>
                  {categories?.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="text-red-500 text-sm mt-1">{errors.category_id}</p>
                )}
              </div>

              <div>
                <label htmlFor="base_price" className="block text-sm font-medium text-gray-700 mb-1">
                  Precio base *
                </label>
                <input
                  type="number"
                  id="base_price"
                  name="base_price"
                  min="0"
                  step="0.01"
                  value={formData.base_price}
                  onChange={handleInputChange}
                  className={`input w-full ${errors.base_price ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                />
                {errors.base_price && (
                  <p className="text-red-500 text-sm mt-1">{errors.base_price}</p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="input w-full"
                placeholder="Descripción detallada del producto..."
              />
            </div>
          </div>

          {/* Variantes */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Package className="h-5 w-5 mr-2" />
                Variantes del Producto
              </h2>
              <button
                type="button"
                onClick={addVariant}
                className="btn btn-secondary flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Variante
              </button>
            </div>

            {errors.variants && (
              <p className="text-red-500 text-sm mb-4">{errors.variants}</p>
            )}

            <div className="space-y-4">
              {formData.variants.map((variant, index) => (
                <div key={index} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-gray-900">Variante {index + 1}</h3>
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Talle *
                      </label>
                      <select
                        value={variant.size_id}
                        onChange={(e) => updateVariant(index, 'size_id', Number(e.target.value))}
                        className={`input w-full ${errors[`variant_${index}_size`] ? 'border-red-500' : ''}`}
                      >
                        <option value="">Seleccionar talle</option>
                        {sizes?.map(size => (
                          <option key={size.id} value={size.id}>
                            {size.name}
                          </option>
                        ))}
                      </select>
                      {errors[`variant_${index}_size`] && (
                        <p className="text-red-500 text-sm mt-1">{errors[`variant_${index}_size`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Color *
                      </label>
                      <select
                        value={variant.color_id}
                        onChange={(e) => updateVariant(index, 'color_id', Number(e.target.value))}
                        className={`input w-full ${errors[`variant_${index}_color`] ? 'border-red-500' : ''}`}
                      >
                        <option value="">Seleccionar color</option>
                        {colors?.map(color => (
                          <option key={color.id} value={color.id}>
                            {color.name}
                          </option>
                        ))}
                      </select>
                      {errors[`variant_${index}_color`] && (
                        <p className="text-red-500 text-sm mt-1">{errors[`variant_${index}_color`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={variant.stock}
                        onChange={(e) => updateVariant(index, 'stock', Number(e.target.value))}
                        className={`input w-full ${errors[`variant_${index}_stock`] ? 'border-red-500' : ''}`}
                      />
                      {errors[`variant_${index}_stock`] && (
                        <p className="text-red-500 text-sm mt-1">{errors[`variant_${index}_stock`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Precio *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={variant.price}
                        onChange={(e) => updateVariant(index, 'price', Number(e.target.value))}
                        className={`input w-full ${errors[`variant_${index}_price`] ? 'border-red-500' : ''}`}
                      />
                      {errors[`variant_${index}_price`] && (
                        <p className="text-red-500 text-sm mt-1">{errors[`variant_${index}_price`]}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-outline"
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary flex items-center"
              disabled={saving || formData.variants.length === 0}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
}
