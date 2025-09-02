import { useState, useEffect, useCallback } from 'react';
import { orderService } from '@/services/api';

export interface Order {
  id: number;
  order_number: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
  };
  status: string;
  total_amount: number;
  created_at: string;
  items_count: number;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  product: {
    name: string;
    price: number;
  };
  size: string;
  color: string;
  quantity: number;
  subtotal: number;
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (params?: any) => {
    try {
      setLoading(true);
      setError(null);
      const response = await orderService.getOrders(params);
      setOrders(response.results || response);
    } catch (err: any) {
      setError(err.message || 'Error al cargar los pedidos');
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrder = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const order = await orderService.getOrder(id);
      return order;
    } catch (err: any) {
      setError(err.message || 'Error al cargar el pedido');
      console.error('Error fetching order:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createOrder = useCallback(async (orderData: any) => {
    try {
      setLoading(true);
      setError(null);
      const newOrder = await orderService.createOrder(orderData);
      // Actualizar la lista de pedidos
      await fetchOrders();
      return newOrder;
    } catch (err: any) {
      setError(err.message || 'Error al crear el pedido');
      console.error('Error creating order:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  const updateOrder = useCallback(async (id: number, orderData: any) => {
    try {
      setLoading(true);
      setError(null);
      const updatedOrder = await orderService.updateOrder(id, orderData);
      // Actualizar la lista de pedidos
      await fetchOrders();
      return updatedOrder;
    } catch (err: any) {
      setError(err.message || 'Error al actualizar el pedido');
      console.error('Error updating order:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    fetchOrders,
    fetchOrder,
    createOrder,
    updateOrder,
  };
}
