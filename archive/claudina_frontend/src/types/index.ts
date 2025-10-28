// Tipos de usuario
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role?: 'admin' | 'operator';
  phone?: string;
  is_active: boolean;
  is_verified: boolean;
  phone_verified: boolean;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

// Tipos de productos
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Size {
  id: number;
  name: string;
  order: number;
  is_active: boolean;
}

export interface Color {
  id: number;
  name: string;
  hex_code?: string;
  is_active: boolean;
}

export interface ProductVariant {
  id: number;
  product: number;
  size: Size;
  color: Color;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  category: Category;
  price_unit: number;
  price_pack?: number;
  pack_quantity: number;
  image?: string;
  is_active: boolean;
  variants: ProductVariant[];
  total_stock: number;
  has_stock: boolean;
  created_at: string;
  updated_at: string;
}

// Tipos de pedidos
export interface Customer {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order: number;
  variant: ProductVariant;
  quantity: number;
  unit_price: number;
  notes?: string;
  total_price: number;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer: Customer;
  status: 'pending' | 'confirmed' | 'in_preparation' | 'ready' | 'delivered' | 'cancelled';
  created_by: User;
  notes?: string;
  delivery_date?: string;
  delivery_address?: string;
  items: OrderItem[];
  total_amount: number;
  total_items: number;
  created_at: string;
  updated_at: string;
}

// Tipos de autenticación
export interface LoginCredentials {
  username_or_email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token?: string;
}

// Tipos de API
export interface ApiResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}

export interface ApiError {
  detail: string;
  [key: string]: any;
}

// Tipos de dashboard
export interface DashboardStats {
  pendingOrders: number;
  lowStockProducts: number;
  monthlySales: number;
  recentOrders: Order[];
}

// Tipos de formularios
export interface CreateOrderData {
  customer_id: number;
  status: Order['status'];
  notes?: string;
  delivery_date?: string;
  delivery_address?: string;
  items: {
    variant_id: number;
    quantity: number;
    notes?: string;
  }[];
} 