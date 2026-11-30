import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import {
  ProductionOrder,
  CreateProductionOrderRequest,
  UpdateProductionStatusRequest,
  UpdateProductionItemProgressRequest,
} from '../types';

export const productionService = {
  async getAll(): Promise<ProductionOrder[]> {
    return apiClient.get<ProductionOrder[]>(API_ENDPOINTS.PRODUCTION);
  },

  async getById(id: number): Promise<ProductionOrder> {
    return apiClient.get<ProductionOrder>(`${API_ENDPOINTS.PRODUCTION}/${id}`);
  },

  async create(data: CreateProductionOrderRequest): Promise<ProductionOrder> {
    return apiClient.post<ProductionOrder>(API_ENDPOINTS.PRODUCTION, data);
  },

  async updateStatus(id: number, data: UpdateProductionStatusRequest): Promise<ProductionOrder> {
    return apiClient.patch<ProductionOrder>(`${API_ENDPOINTS.PRODUCTION}/${id}/status`, data);
  },

  async updateItemProgress(id: number, data: UpdateProductionItemProgressRequest): Promise<ProductionOrder> {
    return apiClient.patch<ProductionOrder>(`${API_ENDPOINTS.PRODUCTION}/${id}/progress`, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.PRODUCTION}/${id}`);
  },
};
