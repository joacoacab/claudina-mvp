'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Phone, Mail, MapPin, Package, CheckCircle, ArrowLeft } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/lib/utils';

interface Customer {
  name: string;
  email: string;
  phone: string;
  address?: string;
}

export default function PedidoPage() {
  const router = useRouter();
  const { cart, clearCart, getTotalPrice } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [customer, setCustomer] = useState<Customer>({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [emailError, setEmailError] = useState('');

  // Función para validar email
  const validateEmail = (email: string) => {
    if (!email) return false; // Email es obligatorio
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Función para manejar cambios en el email
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setCustomer({ ...customer, email });
    
    if (!email) {
      setEmailError('El email es obligatorio');
    } else if (!validateEmail(email)) {
      setEmailError('Por favor ingresa un email válido');
    } else {
      setEmailError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('handleSubmit called!');
    e.preventDefault();
    console.log('Form submitted, current step:', step);
    
    // Solo procesar si estamos en el paso 3 (confirmación)
    if (step !== 3) {
      console.log('Form submitted but not in confirmation step, ignoring...');
      return;
    }
    
    // Validar email antes de enviar
    if (!customer.email) {
      setEmailError('El email es obligatorio');
      return;
    }
    if (!validateEmail(customer.email)) {
      setEmailError('Por favor ingresa un email válido');
      return;
    }
    
    console.log('Starting order creation process...');
    console.log('Cart items:', cart);
    console.log('Customer data:', customer);
    setLoading(true);

    try {
      // Crear cliente
      console.log('Creating customer...');
      const customerResponse = await fetch('http://localhost:8000/api/public/customers/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(customer),
      });
      
      console.log('Customer response status:', customerResponse.status);

      if (!customerResponse.ok) {
        const errorData = await customerResponse.json();
        console.error('Error creating customer:', errorData);
        throw new Error(`Error al crear cliente: ${errorData.detail || 'Error desconocido'}`);
      }

      const customerData = await customerResponse.json();
      console.log('Customer created:', customerData);

      // Crear pedido
      const orderData = {
        customer_id: customerData.id,
        status: 'pending',
        notes: notes,
        items: cart.map(item => ({
          product_variant_id: item.variant.id,
          quantity: item.quantity,
          unit_price: item.variant.price
        }))
      };

      console.log('Creating order with data:', orderData);
      console.log('Sending order request...');

      const orderResponse = await fetch('http://localhost:8000/api/public/orders/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        console.error('Error creating order:', errorData);
        throw new Error(`Error al crear pedido: ${errorData.detail || 'Error desconocido'}`);
      }

      const orderResult = await orderResponse.json();
      console.log('Order created:', orderResult);
      
      setOrderNumber(orderResult.order_number);
      setTrackingCode(orderResult.tracking_code);
      setOrderCreated(true);
      setStep(4);
      
      // Limpiar el carrito después de un pequeño delay para que el usuario vea el resultado
      setTimeout(() => {
        clearCart();
      }, 2000);

    } catch (error) {
      console.error('Error creating order:', error);
      alert(`Error al crear el pedido: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getTrackingUrl = () => {
    if (trackingCode) {
      return `${window.location.origin}/cliente/seguimiento?codigo=${trackingCode}`;
    }
    return '';
  };

  // Cargar datos del usuario logueado
  useEffect(() => {
    if (user) {
      console.log('Loading user data:', user);
      setCustomer({
        name: user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  // Redirigir si el carrito está vacío (solo si no está cargando)
  useEffect(() => {
    console.log('useEffect triggered - cart.length:', cart.length, 'orderCreated:', orderCreated, 'loading:', loading);
    if (cart.length === 0 && !orderCreated && !loading) {
      console.log('Redirecting to /cliente because cart is empty');
      router.push('/cliente');
    }
  }, [cart.length, orderCreated, loading, router]);

  if (cart.length === 0 && !orderCreated && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Carrito Vacío</h1>
          <p className="text-gray-600 mb-6">Agrega productos a tu carrito para continuar</p>
          <a
            href="/cliente"
            className="inline-flex items-center px-4 py-2 bg-claudina-primary text-white rounded-lg hover:bg-claudina-primary/90"
          >
            Volver al Catálogo
          </a>
        </div>
      </div>
    );
  }

  if (orderCreated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">¡Pedido Creado!</h1>
          <p className="text-gray-600 mb-6">
            Tu pedido #{orderNumber} ha sido creado exitosamente.
          </p>
          
          <div className="space-y-4">
            <a
              href={getTrackingUrl()}
              className="block w-full bg-claudina-primary text-white py-3 rounded-lg font-medium hover:bg-claudina-primary/90"
            >
              Ver Seguimiento del Pedido
            </a>
            
            <a
              href="/cliente"
              className="block w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-medium hover:bg-gray-300"
            >
              Volver al Catálogo
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <button
              onClick={() => router.back()}
              className="mr-4 p-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">Crear Pedido</h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-8">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNumber
                    ? 'bg-claudina-primary text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div className={`w-16 h-1 ml-4 ${
                    step > stepNumber ? 'bg-claudina-primary' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center space-x-16 mt-2">
            <span className="text-sm text-gray-600">Datos Personales</span>
            <span className="text-sm text-gray-600">Resumen</span>
            <span className="text-sm text-gray-600">Confirmación</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Customer Info */}
          {step === 1 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Información Personal</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="h-4 w-4 inline mr-2" />
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={customer.name}
                    onChange={(e) => setCustomer({...customer, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-claudina-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="h-4 w-4 inline mr-2" />
                    Teléfono *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-claudina-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="h-4 w-4 inline mr-2" />
                    Email *
                  </label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={handleEmailChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-claudina-primary ${
                      emailError ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="correo@ejemplo.com"
                  />
                  {emailError && (
                    <p className="text-red-500 text-sm mt-1">{emailError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="h-4 w-4 inline mr-2" />
                    Dirección (opcional)
                  </label>
                  <input
                    type="text"
                    value={customer.address}
                    onChange={(e) => setCustomer({...customer, address: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-claudina-primary"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas adicionales (opcional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-claudina-primary"
                  placeholder="Cualquier información adicional sobre tu pedido..."
                />
              </div>

              <div className="flex justify-end mt-6">
                <button
                  type="button"
                  onClick={() => {
                    console.log('Step 1 continue clicked');
                    setStep(2);
                    console.log('Step changed to 2');
                  }}
                  className="px-6 py-2 bg-claudina-primary text-white rounded-lg hover:bg-claudina-primary/90"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Order Summary */}
          {step === 2 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Resumen del Pedido</h2>
              
              <div className="space-y-4">
                {cart.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-sm text-gray-600">
                        {item.variant.size.name} - {item.variant.color.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{item.quantity} x {formatCurrency(item.variant.price)}</p>
                      <p className="text-sm text-gray-600">{formatCurrency(item.variant.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 mt-6">
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>Total:</span>
                  <span className="text-claudina-primary">{formatCurrency(getTotalPrice())}</span>
                </div>
              </div>

              <div className="flex justify-between mt-6">
                <button
                  type="button"
                  onClick={() => {
                    console.log('Step 2 back clicked');
                    setStep(1);
                  }}
                  className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  onClick={() => {
                    console.log('Step 2 continue clicked');
                    setStep(3);
                    console.log('Step changed to 3');
                  }}
                  className="px-6 py-2 bg-claudina-primary text-white rounded-lg hover:bg-claudina-primary/90"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Confirmar Pedido</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Información del Cliente</h3>
                  <div className="bg-gray-50 p-4 rounded">
                    <p><strong>Nombre:</strong> {customer.name}</p>
                    <p><strong>Teléfono:</strong> {customer.phone}</p>
                    <p><strong>Email:</strong> {customer.email}</p>
                    {customer.address && <p><strong>Dirección:</strong> {customer.address}</p>}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Productos</h3>
                  <div className="space-y-2">
                    {cart.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span>{item.product.name} - {item.variant.size.name} - {item.variant.color.name}</span>
                        <span>{item.quantity} x {formatCurrency(item.variant.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {notes && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Notas</h3>
                    <p className="text-gray-600">{notes}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>Total:</span>
                    <span className="text-claudina-primary">{formatCurrency(getTotalPrice())}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    console.log('Confirm order button clicked');
                    console.log('Current step:', step);
                    console.log('Cart length:', cart.length);
                    console.log('Customer data:', customer);
                    handleSubmit(new Event('submit') as any);
                  }}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 flex items-center"
                >
                  {loading && (
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                  {loading ? 'Creando Pedido...' : 'Confirmar Pedido'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
