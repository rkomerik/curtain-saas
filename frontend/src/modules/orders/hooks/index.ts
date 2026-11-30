import { useState, useEffect } from 'react';
import { ordersService } from '../services';
import { Order, CreateOrderRequest, UpdateOrderStatusRequest } from '../types';

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ordersService.getAll();
      setOrders(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return { orders, loading, error, refetch: fetchOrders };
};

export const useOrder = (id: number) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await ordersService.getById(id);
        setOrder(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  return { order, loading, error };
};

export const useOrderMutations = () => {
  const [loading, setLoading] = useState(false);

  const createOrder = async (data: CreateOrderRequest) => {
    setLoading(true);
    try {
      return await ordersService.create(data);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (id: number, data: UpdateOrderStatusRequest) => {
    setLoading(true);
    try {
      return await ordersService.updateStatus(id, data);
    } finally {
      setLoading(false);
    }
  };

  const deleteOrder = async (id: number) => {
    setLoading(true);
    try {
      await ordersService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createOrder, updateOrderStatus, deleteOrder, loading };
};
