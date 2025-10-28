import { useState, useEffect, useCallback } from 'react';
import { publicProductService } from '@/services/api';

export interface Product {
  id: number;
  name: string;
  description: string;
  category: {
    id: number;
    name: string;
  };
  price_unit: number;
  price_pack?: number;
  pack_quantity: number;
  image?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  variants: ProductVariant[];
}

export interface ProductVariant {
  id: number;
  size: {
    id: number;
    name: string;
  };
  color: {
    id: number;
    name: string;
  };
  stock: number;
  price: number;
}

export function usePublicProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async (params?: any) => {
    try {
      setLoading(true);
      setError(null);
      const response = await publicProductService.getProducts(params);
      setProducts(response);
    } catch (err: any) {
      setError(err.message || 'Error al cargar los productos');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProduct = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const product = await publicProductService.getProduct(id);
      return product;
    } catch (err: any) {
      setError(err.message || 'Error al cargar el producto');
      console.error('Error fetching product:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    fetchProducts,
    fetchProduct,
  };
}
