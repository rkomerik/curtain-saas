import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import { Order, CreateOrderRequest, UpdateOrderStatusRequest } from '../types';

export const ordersService = {
  async getAll(): Promise<Order[]> {
    return apiClient.get<Order[]>(API_ENDPOINTS.ORDERS);
  },

  async getById(id: number): Promise<Order> {
    return apiClient.get<Order>(`${API_ENDPOINTS.ORDERS}/${id}`);
  },

  async getByCustomerId(customerId: number): Promise<Order[]> {
    return apiClient.get<Order[]>(`${API_ENDPOINTS.ORDERS}/customer/${customerId}`);
  },

  async create(data: CreateOrderRequest): Promise<Order> {
    return apiClient.post<Order>(API_ENDPOINTS.ORDERS, data);
  },

  async updateStatus(id: number, data: UpdateOrderStatusRequest): Promise<Order> {
    return apiClient.patch<Order>(`${API_ENDPOINTS.ORDERS}/${id}/status`, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.ORDERS}/${id}`);
  },
};
