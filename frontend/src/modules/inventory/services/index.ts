import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import {
  InventoryItem,
  InventoryTransaction,
  CreateInventoryItemRequest,
  UpdateInventoryItemRequest,
  CreateInventoryTransactionRequest,
} from '../types';

export const inventoryService = {
  async getAllItems(): Promise<InventoryItem[]> {
    return apiClient.get<InventoryItem[]>(API_ENDPOINTS.INVENTORY);
  },

  async getItemById(id: number): Promise<InventoryItem> {
    return apiClient.get<InventoryItem>(`${API_ENDPOINTS.INVENTORY}/${id}`);
  },

  async createItem(data: CreateInventoryItemRequest): Promise<InventoryItem> {
    return apiClient.post<InventoryItem>(API_ENDPOINTS.INVENTORY, data);
  },

  async updateItem(id: number, data: UpdateInventoryItemRequest): Promise<InventoryItem> {
    return apiClient.put<InventoryItem>(`${API_ENDPOINTS.INVENTORY}/${id}`, data);
  },

  async deleteItem(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.INVENTORY}/${id}`);
  },

  async getTransactions(itemId?: number): Promise<InventoryTransaction[]> {
    const url = itemId
      ? `${API_ENDPOINTS.INVENTORY}/transactions?itemId=${itemId}`
      : `${API_ENDPOINTS.INVENTORY}/transactions`;
    return apiClient.get<InventoryTransaction[]>(url);
  },

  async createTransaction(data: CreateInventoryTransactionRequest): Promise<InventoryTransaction> {
    return apiClient.post<InventoryTransaction>(`${API_ENDPOINTS.INVENTORY}/transactions`, data);
  },
};
