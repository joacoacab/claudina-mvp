import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { User, LoginCredentials, ApiResponse, ApiError } from '@/types';

// Configuración base de Axios
const api: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de autorización
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('claudina-auth') 
      ? JSON.parse(localStorage.getItem('claudina-auth')!).state.accessToken 
      : null;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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
      console.log('Base URL configurada:', api.defaults.baseURL);
      console.log('URL completa:', `${api.defaults.baseURL}/auth/login/`);
      // Hacer login usando el endpoint personalizado
      const response = await api.post('auth/login/', credentials);
      console.log('Respuesta del servidor:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error en login:', error);
      console.error('Error response:', error.response);
      console.error('Configuración de Axios:', api.defaults);
      if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }
      throw new Error('Credenciales inválidas');
    }
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout/');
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

  getSizes: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/sizes/');
    return response.data;
  },

  getColors: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/colors/');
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
};

export default api; 