import { useState, useEffect, useCallback } from 'react';
import { customerService } from '@/services/api';

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  created_at: string;
  updated_at: string;
  orders_count?: number;
  total_spent?: number;
  last_order_date?: string;
}

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async (params?: any) => {
    try {
      setLoading(true);
      setError(null);
      const response = await customerService.getCustomers(params);
      setCustomers(response.results || response);
    } catch (err: any) {
      setError(err.message || 'Error al cargar los clientes');
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomer = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const customer = await customerService.getCustomer(id);
      return customer;
    } catch (err: any) {
      setError(err.message || 'Error al cargar el cliente');
      console.error('Error fetching customer:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCustomer = useCallback(async (customerData: any) => {
    try {
      setLoading(true);
      setError(null);
      const newCustomer = await customerService.createCustomer(customerData);
      // Actualizar la lista de clientes
      await fetchCustomers();
      return newCustomer;
    } catch (err: any) {
      setError(err.message || 'Error al crear el cliente');
      console.error('Error creating customer:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomers]);

  const updateCustomer = useCallback(async (id: number, customerData: any) => {
    try {
      setLoading(true);
      setError(null);
      const updatedCustomer = await customerService.updateCustomer(id, customerData);
      // Actualizar la lista de clientes
      await fetchCustomers();
      return updatedCustomer;
    } catch (err: any) {
      setError(err.message || 'Error al actualizar el cliente');
      console.error('Error updating customer:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomers]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return {
    customers,
    loading,
    error,
    fetchCustomers,
    fetchCustomer,
    createCustomer,
    updateCustomer,
  };
}
