'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { 
  ArrowLeft, 
  Plus, 
  Trash2,
  User,
  ShoppingBag,
  Save
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formatCurrency } from '@/lib/utils';

interface OrderItem {
  product_id: number;
  product_name: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface NewOrderForm {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  items: OrderItem[];
  notes: string;
}

export default function NewOrderPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<NewOrderForm>({
    defaultValues: {
      customer_name: '',
      customer_phone: '',
      customer_email: '',
      customer_address: '',
      items: [
        {
          product_id: 1,
          product_name: 'Blusa de Algodón XL',
          size: 'XL',
          color: 'Azul',
          quantity: 1,
          price: 8500,
          subtotal: 8500,
        },
      ],
      notes: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  // Productos de ejemplo
  const products = [
    { id: 1, name: 'Blusa de Algodón XL', price: 8500 },
    { id: 2, name: 'Pantalón Jean XXL', price: 12000 },
    { id: 3, name: 'Vestido de Verano XL', price: 9500 },
    { id: 4, name: 'Camisa Formal XXL', price: 11000 },
  ];

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
  const colors = ['Azul', 'Negro', 'Blanco', 'Rosa', 'Verde', 'Rojo', 'Gris'];

  const watchItems = watch('items');

  const calculateSubtotal = (quantity: number, price: number) => {
    return quantity * price;
  };

  const updateItemSubtotal = (index: number) => {
    const item = watchItems[index];
    const subtotal = calculateSubtotal(item.quantity, item.price);
    setValue(`items.${index}.subtotal`, subtotal);
  };

  const addItem = () => {
    append({
      product_id: 1,
      product_name: 'Blusa de Algodón XL',
      size: 'XL',
      color: 'Azul',
      quantity: 1,
      price: 8500,
      subtotal: 8500,
    });
  };

  const removeItem = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const handleProductChange = (index: number, productId: number) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      setValue(`items.${index}.product_id`, product.id);
      setValue(`items.${index}.product_name`, product.name);
      setValue(`items.${index}.price`, product.price);
      updateItemSubtotal(index);
    }
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    setValue(`items.${index}.quantity`, quantity);
    updateItemSubtotal(index);
  };

  const calculateTotal = () => {
    return watchItems.reduce((total, item) => total + item.subtotal, 0);
  };

  const onSubmit = async (data: NewOrderForm) => {
    setIsSubmitting(true);
    
    try {
      // TODO: Implementar llamada a la API
      console.log('Creando pedido:', data);
      
      // Simular delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('Pedido creado exitosamente');
      router.push('/orders');
    } catch (error) {
      alert('Error al crear el pedido');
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
              Nuevo Pedido
            </h1>
          </div>
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            className="btn btn-primary flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Guardando...' : 'Guardar Pedido'}
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Información del Cliente */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Información del Cliente
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre *
                </label>
                <input
                  {...register('customer_name', { required: 'El nombre es requerido' })}
                  className="input"
                  placeholder="Nombre del cliente"
                />
                {errors.customer_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.customer_name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono *
                </label>
                <input
                  {...register('customer_phone', { required: 'El teléfono es requerido' })}
                  className="input"
                  placeholder="11-1234-5678"
                />
                {errors.customer_phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.customer_phone.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  {...register('customer_email')}
                  type="email"
                  className="input"
                  placeholder="cliente@email.com"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dirección
                </label>
                <input
                  {...register('customer_address')}
                  className="input"
                  placeholder="Dirección completa"
                />
              </div>
            </div>
          </div>

          {/* Productos */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <ShoppingBag className="h-5 w-5 mr-2" />
                Productos
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="btn btn-outline flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Producto
              </button>
            </div>

            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-medium text-gray-900">
                      Producto {index + 1}
                    </h3>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Producto *
                      </label>
                      <select
                        {...register(`items.${index}.product_id` as const)}
                        onChange={(e) => handleProductChange(index, parseInt(e.target.value))}
                        className="input"
                      >
                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name} - {formatCurrency(product.price)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Talle *
                      </label>
                      <select
                        {...register(`items.${index}.size` as const)}
                        className="input"
                      >
                        {sizes.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Color *
                      </label>
                      <select
                        {...register(`items.${index}.color` as const)}
                        className="input"
                      >
                        {colors.map((color) => (
                          <option key={color} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cantidad *
                      </label>
                      <input
                        {...register(`items.${index}.quantity` as const, {
                          required: 'La cantidad es requerida',
                          min: { value: 1, message: 'Mínimo 1' },
                        })}
                        type="number"
                        min="1"
                        onChange={(e) => handleQuantityChange(index, parseInt(e.target.value))}
                        className="input"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">Precio unitario</p>
                      <p className="font-medium">{formatCurrency(watchItems[index]?.price || 0)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Subtotal</p>
                      <p className="font-medium text-lg">
                        {formatCurrency(watchItems[index]?.subtotal || 0)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notas */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Notas Adicionales
            </h2>
            <textarea
              {...register('notes')}
              rows={3}
              className="input"
              placeholder="Observaciones especiales, instrucciones de entrega, etc."
            />
          </div>

          {/* Resumen */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Resumen del Pedido
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>{formatCurrency(calculateTotal())}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Envío</span>
                <span>Gratis</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatCurrency(calculateTotal())}</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
} 