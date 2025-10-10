import { useState, useEffect, useCallback } from 'react';
import { productService } from '@/services/api';

export interface Product {
  id: number;
  name: string;
  description: string;
  category: {
    id: number;
    name: string;
  };
  price: number;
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

export interface Category {
  id: number;
  name: string;
}

export interface Size {
  id: number;
  name: string;
}

export interface Color {
  id: number;
  name: string;
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async (params?: any) => {
    try {
      setLoading(true);
      setError(null);
      const response = await productService.getProducts(params);
      setProducts(response.results || response);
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
      const product = await productService.getProduct(id);
      return product;
    } catch (err: any) {
      setError(err.message || 'Error al cargar el producto');
      console.error('Error fetching product:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await productService.getCategories();
      const categoriesData = response.results || response;
      setCategories(categoriesData);
      return categoriesData;
    } catch (err: any) {
      console.error('Error fetching categories:', err);
      throw err;
    }
  }, []);

  const fetchSizes = useCallback(async () => {
    try {
      const response = await productService.getSizes();
      const sizesData = response.results || response;
      setSizes(sizesData);
      return sizesData;
    } catch (err: any) {
      console.error('Error fetching sizes:', err);
      throw err;
    }
  }, []);

  const fetchColors = useCallback(async () => {
    try {
      const response = await productService.getColors();
      const colorsData = response.results || response;
      setColors(colorsData);
      return colorsData;
    } catch (err: any) {
      console.error('Error fetching colors:', err);
      throw err;
    }
  }, []);

  const updateProduct = useCallback(async (id: number, productData: any) => {
    try {
      setLoading(true);
      setError(null);
      const updatedProduct = await productService.updateProduct(id, productData);
      // Actualizar la lista de productos
      setProducts(prev => prev.map(p => p.id === id ? updatedProduct : p));
      return updatedProduct;
    } catch (err: any) {
      setError(err.message || 'Error al actualizar el producto');
      console.error('Error updating product:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createProduct = useCallback(async (productData: any) => {
    try {
      setLoading(true);
      setError(null);
      const newProduct = await productService.createProduct(productData);
      // Agregar el nuevo producto a la lista
      setProducts(prev => [newProduct, ...prev]);
      return newProduct;
    } catch (err: any) {
      setError(err.message || 'Error al crear el producto');
      console.error('Error creating product:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCategory = useCallback(async (categoryData: any) => {
    try {
      const newCategory = await productService.createCategory(categoryData);
      // Agregar la nueva categoría a la lista
      setCategories(prev => [newCategory, ...prev]);
      return newCategory;
    } catch (err: any) {
      console.error('Error creating category:', err);
      throw err;
    }
  }, []);

  const createSize = useCallback(async (sizeData: any) => {
    try {
      const newSize = await productService.createSize(sizeData);
      // Agregar el nuevo talle a la lista
      setSizes(prev => [newSize, ...prev]);
      return newSize;
    } catch (err: any) {
      console.error('Error creating size:', err);
      throw err;
    }
  }, []);

  const createColor = useCallback(async (colorData: any) => {
    try {
      const newColor = await productService.createColor(colorData);
      // Agregar el nuevo color a la lista
      setColors(prev => [newColor, ...prev]);
      return newColor;
    } catch (err: any) {
      console.error('Error creating color:', err);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    categories,
    sizes,
    colors,
    loading,
    error,
    fetchProducts,
    fetchProduct,
    updateProduct,
    createProduct,
    createCategory,
    createSize,
    createColor,
    fetchCategories,
    fetchSizes,
    fetchColors,
  };
}
