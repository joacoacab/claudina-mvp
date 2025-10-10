'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { 
  ArrowLeft, 
  Save,
  Package,
  Tag,
  Palette,
  Ruler,
  Plus
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useProducts } from '@/hooks/useProducts';
import { formatCurrency } from '@/lib/utils';
import CreateCategoryModal from '@/components/CreateCategoryModal';
import CreateSizeModal from '@/components/CreateSizeModal';
import CreateColorModal from '@/components/CreateColorModal';

interface NewProductForm {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  sizes: string[];
  colors: string[];
  is_active: boolean;
}

export default function NewProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { 
    createProduct, 
    createCategory, 
    createSize, 
    createColor,
    categories, 
    sizes, 
    colors, 
    fetchCategories, 
    fetchSizes, 
    fetchColors 
  } = useProducts();

  // Estados para los modales
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [showColorModal, setShowColorModal] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<NewProductForm>({
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      category: '',
      sizes: [],
      colors: [],
      is_active: true,
    },
  });

  // Cargar datos del backend
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchCategories(),
          fetchSizes(),
          fetchColors()
        ]);
      } catch (error) {
        console.error('Error cargando datos:', error);
      }
    };
    loadData();
  }, [fetchCategories, fetchSizes, fetchColors]);

  // Funciones para crear elementos
  const handleCreateCategory = async (name: string, description: string) => {
    try {
      await createCategory({ name, description });
      alert('Categoría creada exitosamente');
    } catch (error: any) {
      alert(`Error al crear categoría: ${error.message}`);
    }
  };

  const handleCreateSize = async (name: string, description?: string) => {
    try {
      await createSize({ name, description });
      alert('Talle creado exitosamente');
    } catch (error: any) {
      alert(`Error al crear talle: ${error.message}`);
    }
  };

  const handleCreateColor = async (name: string, hexCode?: string) => {
    try {
      await createColor({ name, hex_code: hexCode });
      alert('Color creado exitosamente');
    } catch (error: any) {
      alert(`Error al crear color: ${error.message}`);
    }
  };

  const watchedSizes = watch('sizes');
  const watchedColors = watch('colors');

  const toggleSize = (size: string) => {
    const currentSizes = watchedSizes || [];
    const newSizes = currentSizes.includes(size)
      ? currentSizes.filter(s => s !== size)
      : [...currentSizes, size];
    // TODO: Implementar actualización del campo sizes
  };

  const toggleColor = (color: string) => {
    const currentColors = watchedColors || [];
    const newColors = currentColors.includes(color)
      ? currentColors.filter(c => c !== color)
      : [...currentColors, color];
    // TODO: Implementar actualización del campo colors
  };

  const onSubmit = async (data: NewProductForm) => {
    setIsSubmitting(true);
    
    try {
      // Preparar datos para la API
      const productData = {
        name: data.name,
        description: data.description,
        category_id: data.category,
        price_unit: data.price,  // Cambiar base_price por price_unit
        variants: data.sizes.flatMap(size => 
          data.colors.map(color => ({
            size_id: size,
            color_id: color,
            stock: data.stock,
            price: data.price
          }))
        ),
        is_active: data.is_active
      };

      console.log('Creando producto:', productData);
      
      // Llamar a la API real
      await createProduct(productData);
      
      alert('Producto creado exitosamente');
      router.push('/products');
    } catch (error: any) {
      alert(`Error al crear el producto: ${error.message || 'Error desconocido'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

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
              Nuevo Producto
            </h1>
          </div>
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            className="btn btn-primary flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Guardando...' : 'Guardar Producto'}
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Información Básica */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Package className="h-5 w-5 mr-2" />
              Información Básica
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del Producto *
                </label>
                <input
                  {...register('name', { required: 'El nombre es requerido' })}
                  className="input"
                  placeholder="Ej: Blusa de Algodón XL"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción *
                </label>
                <textarea
                  {...register('description', { required: 'La descripción es requerida' })}
                  rows={3}
                  className="input"
                  placeholder="Describe el producto, materiales, características especiales..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Categoría *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(true)}
                    className="text-sm text-claudina-primary hover:text-claudina-primary-dark flex items-center"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Nueva Categoría
                  </button>
                </div>
                <select
                  {...register('category', { required: 'La categoría es requerida' })}
                  className="input"
                >
                  <option value="">Seleccionar categoría</option>
                  {categories?.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <select
                  {...register('is_active')}
                  className="input"
                >
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>
            </div>
          </div>

          {/* Precio y Stock */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Tag className="h-5 w-5 mr-2" />
              Precio y Stock
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    $
                  </span>
                  <input
                    {...register('price', { 
                      required: 'El precio es requerido',
                      min: { value: 0, message: 'El precio debe ser mayor a 0' }
                    })}
                    type="number"
                    step="0.01"
                    className="input pl-8"
                    placeholder="0.00"
                  />
                </div>
                {errors.price && (
                  <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stock Inicial *
                </label>
                <input
                  {...register('stock', { 
                    required: 'El stock es requerido',
                    min: { value: 0, message: 'El stock debe ser mayor o igual a 0' }
                  })}
                  type="number"
                  min="0"
                  className="input"
                  placeholder="0"
                />
                {errors.stock && (
                  <p className="mt-1 text-sm text-red-600">{errors.stock.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Talles Disponibles */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Ruler className="h-5 w-5 mr-2" />
                Talles Disponibles
              </h2>
              <button
                type="button"
                onClick={() => setShowSizeModal(true)}
                className="btn btn-outline btn-sm flex items-center"
              >
                <Plus className="h-3 w-3 mr-1" />
                Nuevo Talle
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
              {sizes?.map((size) => (
                <label key={size.id} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    value={size.id}
                    defaultChecked={false}
                    className="rounded border-gray-300 text-claudina-primary focus:ring-claudina-primary"
                  />
                  <span className="text-sm">{size.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Colores Disponibles */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Palette className="h-5 w-5 mr-2" />
                Colores Disponibles
              </h2>
              <button
                type="button"
                onClick={() => setShowColorModal(true)}
                className="btn btn-outline btn-sm flex items-center"
              >
                <Plus className="h-3 w-3 mr-1" />
                Nuevo Color
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
              {colors?.map((color) => (
                <label key={color.id} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    value={color.id}
                    defaultChecked={false}
                    className="rounded border-gray-300 text-claudina-primary focus:ring-claudina-primary"
                  />
                  <span className="text-sm">{color.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Vista Previa */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Vista Previa
            </h2>
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {watch('name') || 'Nombre del Producto'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {watch('description') || 'Descripción del producto'}
                  </p>
                  <div className="flex space-x-4 mt-2 text-sm text-gray-500">
                    <span>Categoría: {watch('category') || 'Sin categoría'}</span>
                    <span>Stock: {watch('stock') || 0} unidades</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(watch('price') || 0)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {watch('is_active') ? 'Activo' : 'Inactivo'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Modales */}
        <CreateCategoryModal
          isOpen={showCategoryModal}
          onClose={() => setShowCategoryModal(false)}
          onSave={handleCreateCategory}
        />
        
        <CreateSizeModal
          isOpen={showSizeModal}
          onClose={() => setShowSizeModal(false)}
          onSave={handleCreateSize}
        />
        
        <CreateColorModal
          isOpen={showColorModal}
          onClose={() => setShowColorModal(false)}
          onSave={handleCreateColor}
        />
      </div>
    </ProtectedRoute>
  );
} 