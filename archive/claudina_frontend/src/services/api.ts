import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { User, LoginCredentials, ApiResponse, ApiError } from '@/types';

// Configuración base de Axios
const api: AxiosInstance = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Importante para las cookies de sesión
});

// Interceptor para agregar token de autorización
api.interceptors.request.use(
  async (config) => {
    // Agregar headers de autenticación
    config.withCredentials = true;
    
    // Agregar token JWT si está disponible
    const authData = localStorage.getItem('claudina-auth');
    if (authData) {
      try {
        const parsed = JSON.parse(authData);
        if (parsed.state?.accessToken) {
          config.headers.Authorization = `Bearer ${parsed.state.accessToken}`;
        }
      } catch (error) {
        console.warn('Error parsing auth data:', error);
      }
    }
    
    // Para Django con autenticación por sesión, necesitamos manejar CSRF
    // Pero no para el endpoint de login que ya está exento de CSRF
    if ((config.method === 'post' || config.method === 'put' || config.method === 'patch' || config.method === 'delete') 
        && !config.url?.includes('/auth/login/')) {
      try {
        // Obtener token CSRF de las cookies primero
        const cookies = document.cookie.split(';');
        const csrfCookie = cookies.find(cookie => cookie.trim().startsWith('csrftoken='));
        
        if (csrfCookie) {
          const csrfToken = csrfCookie.split('=')[1];
          config.headers['X-CSRFToken'] = csrfToken;
        } else {
          // Si no hay cookie, obtener del endpoint
          const csrfResponse = await fetch('http://localhost:8000/api/auth/csrf/', {
            credentials: 'include',
          });
          if (csrfResponse.ok) {
            const csrfData = await csrfResponse.json();
            config.headers['X-CSRFToken'] = csrfData.csrfToken;
          }
        }
      } catch (error) {
        console.warn('No se pudo obtener el token CSRF:', error);
        // Continuar sin CSRF token si no se puede obtener
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirigir al login si no está autenticado
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Servicio de autenticación
export const authService = {
  login: async (credentials: LoginCredentials): Promise<{user: User, access: string}> => {
    try {
      console.log('Intentando login con:', credentials);
      // Hacer login usando el endpoint personalizado de Django
      const response = await api.post('auth/login/', credentials);
      console.log('Respuesta del servidor:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error en login:', error);
      if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }
      throw new Error('Credenciales inválidas');
    }
  },

  logout: async (): Promise<void> => {
    try {
      // Django no tiene un endpoint de logout específico, pero podemos limpiar las cookies
      localStorage.removeItem('claudina-auth');
      // También podemos hacer una llamada al admin logout si es necesario
      window.location.href = 'http://localhost:8000/admin/logout/';
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/auth/user/');
    return response.data;
  },
};

// Servicio de usuarios
export const userService = {
  getUsers: async (): Promise<ApiResponse<User>> => {
    const response = await api.get('/users/');
    return response.data;
  },

  getUser: async (id: number): Promise<User> => {
    const response = await api.get(`/users/${id}/`);
    return response.data;
  },
};

// Servicio de productos
export const productService = {
  getProducts: async (params?: any): Promise<ApiResponse<any>> => {
    const response = await api.get('/products/', { params });
    return response.data;
  },

  getProduct: async (id: number): Promise<any> => {
    const response = await api.get(`/products/${id}/`);
    return response.data;
  },

  getCategories: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/categories/');
    return response.data;
  },
};

// Servicio público de productos (sin autenticación)
export const publicProductService = {
  getProducts: async (params?: any): Promise<any[]> => {
    const response = await api.get('/public/products/', { params });
    return response.data;
  },

  getProduct: async (id: number): Promise<any> => {
    const response = await api.get(`/public/products/${id}/`);
    return response.data;
  },

  getSizes: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/sizes/');
    return response.data;
  },

  getColors: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/colors/');
    return response.data;
  },

  updateProduct: async (id: number, productData: any): Promise<any> => {
    const response = await api.patch(`/products/${id}/`, productData);
    return response.data;
  },

  createProduct: async (productData: any): Promise<any> => {
    const response = await api.post('/products/', productData);
    return response.data;
  },

  createCategory: async (categoryData: any): Promise<any> => {
    const response = await api.post('/categories/', categoryData);
    return response.data;
  },

  createSize: async (sizeData: any): Promise<any> => {
    const response = await api.post('/sizes/', sizeData);
    return response.data;
  },

  createColor: async (colorData: any): Promise<any> => {
    const response = await api.post('/colors/', colorData);
    return response.data;
  },
};

// Servicio de pedidos
export const orderService = {
  getOrders: async (params?: any): Promise<ApiResponse<any>> => {
    const response = await api.get('/orders/', { params });
    return response.data;
  },

  getOrder: async (id: number): Promise<any> => {
    const response = await api.get(`/orders/${id}/`);
    return response.data;
  },

  createOrder: async (orderData: any): Promise<any> => {
    const response = await api.post('/orders/', orderData);
    return response.data;
  },

  updateOrder: async (id: number, orderData: any): Promise<any> => {
    const response = await api.patch(`/orders/${id}/`, orderData);
    return response.data;
  },

  downloadOrderPDF: (orderId: number): string => {
    return `/orders/pdf/${orderId}/download/`;
  },

  viewOrderPDF: (orderId: number): string => {
    return `/orders/pdf/${orderId}/view/`;
  },
};

// Servicio de clientes
export const customerService = {
  getCustomers: async (params?: any): Promise<ApiResponse<any>> => {
    const response = await api.get('/customers/', { params });
    return response.data;
  },

  getCustomer: async (id: number): Promise<any> => {
    const response = await api.get(`/customers/${id}/`);
    return response.data;
  },

  createCustomer: async (customerData: any): Promise<any> => {
    const response = await api.post('/customers/', customerData);
    return response.data;
  },

  updateCustomer: async (id: number, customerData: any): Promise<any> => {
    const response = await api.patch(`/customers/${id}/`, customerData);
    return response.data;
  },
};

export default api; 