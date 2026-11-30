import { useState, useEffect } from 'react';
import { customersService } from '../services';
import { Customer, CreateCustomerRequest, UpdateCustomerRequest } from '../types';

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await customersService.getAll();
      setCustomers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return { customers, loading, error, refetch: fetchCustomers };
};

export const useCustomer = (id: number) => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCustomer = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await customersService.getById(id);
        setCustomer(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id]);

  return { customer, loading, error };
};

export const useCustomerMutations = () => {
  const [loading, setLoading] = useState(false);

  const createCustomer = async (data: CreateCustomerRequest) => {
    setLoading(true);
    try {
      const created = await customersService.create(data);
      return created;
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = async (id: number, data: UpdateCustomerRequest) => {
    setLoading(true);
    try {
      const updated = await customersService.update(id, data);
      return updated;
    } finally {
      setLoading(false);
    }
  };

  const deleteCustomer = async (id: number) => {
    setLoading(true);
    try {
      await customersService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createCustomer, updateCustomer, deleteCustomer, loading };
};
