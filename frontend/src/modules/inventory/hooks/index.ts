import { useState, useEffect } from 'react';
import { inventoryService } from '../services';
import {
  InventoryItem,
  InventoryTransaction,
  CreateInventoryItemRequest,
  UpdateInventoryItemRequest,
  CreateInventoryTransactionRequest,
} from '../types';

export const useInventoryItems = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await inventoryService.getAllItems();
      setItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { items, loading, error, refetch: fetchItems };
};

export const useInventoryItem = (id: number) => {
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await inventoryService.getItemById(id);
        setItem(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  return { item, loading, error };
};

export const useInventoryMutations = () => {
  const [loading, setLoading] = useState(false);

  const createItem = async (data: CreateInventoryItemRequest) => {
    setLoading(true);
    try {
      return await inventoryService.createItem(data);
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (id: number, data: UpdateInventoryItemRequest) => {
    setLoading(true);
    try {
      return await inventoryService.updateItem(id, data);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id: number) => {
    setLoading(true);
    try {
      await inventoryService.deleteItem(id);
    } finally {
      setLoading(false);
    }
  };

  const createTransaction = async (data: CreateInventoryTransactionRequest) => {
    setLoading(true);
    try {
      return await inventoryService.createTransaction(data);
    } finally {
      setLoading(false);
    }
  };

  return { createItem, updateItem, deleteItem, createTransaction, loading };
};

export const useInventoryTransactions = (itemId?: number) => {
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await inventoryService.getTransactions(itemId);
      setTransactions(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [itemId]);

  return { transactions, loading, error, refetch: fetchTransactions };
};
