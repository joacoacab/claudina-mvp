'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Plus, Trash2, ShoppingCart, User, Package, Search } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useCustomers } from '@/hooks/useCustomers';
import { useProducts } from '@/hooks/useProducts';
import { useOrders } from '@/hooks/useOrders';
import { useToast } from '@/contexts/ToastContext';

interface OrderItem {
  product_variant_id: number;
  quantity: number;
  unit_price: number;
  notes: string;
}

interface OrderFormData {
  customer_id: number;
  delivery_date: string;
  delivery_address: string;
  notes: string;
  items: OrderItem[];
}

export default function NewOrderPage() {
  const router = useRouter();
  const { customers, fetchCustomers } = useCustomers();
  const { products, fetchProducts } = useProducts();
  const { createOrder } = useOrders();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState<OrderFormData>({
    customer_id: 0,
    delivery_date: '',
    delivery_address: '',
    notes: '',
    items: []
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchCustomers();
    fetchProducts();
  }, [fetchCustomers, fetchProducts]);

  // Detectar si se acaba de crear un cliente y seleccionarlo automáticamente
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const newCustomerId = urlParams.get('newCustomerId');
    
    if (newCustomerId && customers.length > 0) {
      const customer = customers.find(c => c.id === Number(newCustomerId));
      if (customer) {
        setFormData(prev => ({
          ...prev,
          customer_id: Number(newCustomerId),
          delivery_address: customer.address || '',
          notes: `Cliente: ${customer.name} - Tel: ${customer.phone}${customer.email ? ` - Email: ${customer.email}` : ''}`
        }));
        
        // Limpiar el parámetro de la URL
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('newCustomerId');
        window.history.replaceState({}, '', newUrl.toString());
      }
    }
  }, [customers]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Si se está seleccionando un cliente, completar automáticamente los campos
    if (name === 'customer_id') {
      const selectedCustomer = customers.find(customer => customer.id === Number(value));
      if (selectedCustomer) {
        setFormData(prev => ({
          ...prev,
          [name]: value,
          delivery_address: selectedCustomer.address || '',
          notes: `Cliente: ${selectedCustomer.name} - Tel: ${selectedCustomer.phone}${selectedCustomer.email ? ` - Email: ${selectedCustomer.email}` : ''}`
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          product_variant_id: 0,
          quantity: 1,
          unit_price: 0,
          notes: ''
        }
      ]
    }));
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, field: keyof OrderItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const getProductVariant = (variantId: number) => {
    return products.flatMap(p => p.variants || []).find(v => v.id === variantId);
  };

  const calculateTotal = () => {
    return formData.items.reduce((total, item) => total + (item.quantity * item.unit_price), 0);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.customer_id) {
      newErrors.customer_id = 'Debe seleccionar un cliente';
    }
    
    if (formData.items.length === 0) {
      newErrors.items = 'Debe agregar al menos un producto';
    }
    
    formData.items.forEach((item, index) => {
      if (!item.product_variant_id) {
        newErrors[`item_${index}_variant`] = 'Debe seleccionar un producto';
      }
      if (item.quantity <= 0) {
        newErrors[`item_${index}_quantity`] = 'La cantidad debe ser mayor a 0';
      }
      if (item.unit_price <= 0) {
        newErrors[`item_${index}_price`] = 'El precio debe ser mayor a 0';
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
      setLoading(true);
      const orderData = {
        ...formData,
        total_amount: calculateTotal()
      };
      
      await createOrder(orderData);
      showToast('success', 'Pedido creado exitosamente', 'El pedido se ha guardado correctamente');
      router.push('/orders');
    } catch (error: any) {
      showToast('error', 'Error al crear pedido', error.message);
    } finally {
      setLoading(false);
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
            <h1 className="text-2xl font-bold text-gray-900">Nuevo Pedido</h1>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información del pedido */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <ShoppingCart className="h-5 w-5 mr-2" />
              Información del Pedido
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cliente *
                </label>
                <div className="space-y-2">
                  {/* Búsqueda de cliente */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Buscar cliente por nombre, teléfono o email..."
                      className="input w-full pr-10"
                      onChange={(e) => {
                        const searchTerm = e.target.value.toLowerCase();
                        const filtered = customers.filter(customer => 
                          customer.name.toLowerCase().includes(searchTerm) ||
                          customer.phone.includes(searchTerm) ||
                          (customer.email && customer.email.toLowerCase().includes(searchTerm))
                        );
                        // Aquí podrías implementar una búsqueda más avanzada
                      }}
                    />
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                  
                  {/* Lista de clientes filtrados */}
                  <select
                    name="customer_id"
                    value={formData.customer_id}
                    onChange={handleInputChange}
                    className={`input w-full ${errors.customer_id ? 'border-red-500' : ''}`}
                  >
                    <option value="">Seleccionar cliente existente</option>
                    {customers.map(customer => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name} - {customer.phone}
                      </option>
                    ))}
                  </select>
                  
                  {/* Botón para crear nuevo cliente */}
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 h-px bg-gray-300"></div>
                    <span className="text-sm text-gray-500">o</span>
                    <div className="flex-1 h-px bg-gray-300"></div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => router.push('/customers/new?returnTo=/orders/new')}
                    className="btn btn-outline w-full flex items-center justify-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Crear nuevo cliente
                  </button>
                </div>
                
                {errors.customer_id && (
                  <p className="text-red-500 text-sm mt-1">{errors.customer_id}</p>
                )}
              </div>

              <div>
                <label htmlFor="delivery_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha de entrega
                </label>
                <input
                  type="date"
                  id="delivery_date"
                  name="delivery_date"
                  value={formData.delivery_date}
                  onChange={handleInputChange}
                  className="input w-full"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="delivery_address" className="block text-sm font-medium text-gray-700 mb-1">
                  Dirección de entrega
                </label>
                <input
                  type="text"
                  id="delivery_address"
                  name="delivery_address"
                  value={formData.delivery_address}
                  onChange={handleInputChange}
                  className="input w-full"
                  placeholder="Dirección de entrega (opcional)"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Notas del pedido
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={3}
                  className="input w-full"
                  placeholder="Notas adicionales sobre el pedido..."
                />
              </div>
            </div>
          </div>

          {/* Productos */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Package className="h-5 w-5 mr-2" />
                Productos del Pedido
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="btn btn-secondary flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Producto
              </button>
            </div>

            {errors.items && (
              <p className="text-red-500 text-sm mb-4">{errors.items}</p>
            )}

            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-gray-900">Producto {index + 1}</h3>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Producto *
                      </label>
                      <select
                        value={item.product_variant_id}
                        onChange={(e) => updateItem(index, 'product_variant_id', Number(e.target.value))}
                        className={`input w-full ${errors[`item_${index}_variant`] ? 'border-red-500' : ''}`}
                      >
                        <option value="">Seleccionar producto</option>
                        {products.map(product => 
                          (product.variants || []).map(variant => (
                            <option key={variant.id} value={variant.id}>
                              {product.name} - {variant.size?.name} - {variant.color?.name}
                            </option>
                          ))
                        )}
                      </select>
                      {errors[`item_${index}_variant`] && (
                        <p className="text-red-500 text-sm mt-1">{errors[`item_${index}_variant`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cantidad *
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                        className={`input w-full ${errors[`item_${index}_quantity`] ? 'border-red-500' : ''}`}
                      />
                      {errors[`item_${index}_quantity`] && (
                        <p className="text-red-500 text-sm mt-1">{errors[`item_${index}_quantity`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Precio unitario *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', Number(e.target.value))}
                        className={`input w-full ${errors[`item_${index}_price`] ? 'border-red-500' : ''}`}
                      />
                      {errors[`item_${index}_price`] && (
                        <p className="text-red-500 text-sm mt-1">{errors[`item_${index}_price`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Subtotal
                      </label>
                      <p className="text-lg font-semibold text-gray-900">
                        ${(item.quantity * item.unit_price).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notas del producto
                    </label>
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => updateItem(index, 'notes', e.target.value)}
                      className="input w-full"
                      placeholder="Notas específicas para este producto..."
                    />
                  </div>
                </div>
              ))}
            </div>

            {formData.items.length > 0 && (
              <div className="mt-6 pt-4 border-t">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total del Pedido:</span>
                  <span className="text-claudina-primary">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-outline"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary flex items-center"
              disabled={loading || formData.items.length === 0}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Crear Pedido
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
} 