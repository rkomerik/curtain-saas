import { useState, useEffect } from 'react';
import { productionService } from '../services';
import {
  ProductionOrder,
  CreateProductionOrderRequest,
  UpdateProductionStatusRequest,
  UpdateProductionItemProgressRequest,
} from '../types';

export const useProductionOrders = () => {
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productionService.getAll();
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

export const useProductionOrder = (id: number) => {
  const [order, setOrder] = useState<ProductionOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await productionService.getById(id);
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

export const useProductionMutations = () => {
  const [loading, setLoading] = useState(false);

  const createOrder = async (data: CreateProductionOrderRequest) => {
    setLoading(true);
    try {
      return await productionService.create(data);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, data: UpdateProductionStatusRequest) => {
    setLoading(true);
    try {
      return await productionService.updateStatus(id, data);
    } finally {
      setLoading(false);
    }
  };

  const updateItemProgress = async (id: number, data: UpdateProductionItemProgressRequest) => {
    setLoading(true);
    try {
      return await productionService.updateItemProgress(id, data);
    } finally {
      setLoading(false);
    }
  };

  const deleteOrder = async (id: number) => {
    setLoading(true);
    try {
      await productionService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createOrder, updateStatus, updateItemProgress, deleteOrder, loading };
};
