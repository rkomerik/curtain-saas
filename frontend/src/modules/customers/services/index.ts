import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import { Customer, CreateCustomerRequest, UpdateCustomerRequest } from '../types';

export const customersService = {
  async getAll(): Promise<Customer[]> {
    return apiClient.get<Customer[]>(API_ENDPOINTS.CUSTOMERS);
  },

  async getById(id: number): Promise<Customer> {
    return apiClient.get<Customer>(`${API_ENDPOINTS.CUSTOMERS}/${id}`);
  },

  async create(data: CreateCustomerRequest): Promise<Customer> {
    return apiClient.post<Customer>(API_ENDPOINTS.CUSTOMERS, data);
  },

  async update(id: number, data: UpdateCustomerRequest): Promise<Customer> {
    return apiClient.put<Customer>(`${API_ENDPOINTS.CUSTOMERS}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.CUSTOMERS}/${id}`);
  },

  async search(query: string): Promise<Customer[]> {
    return apiClient.get<Customer[]>(`${API_ENDPOINTS.CUSTOMERS}/search?q=${query}`);
  },
};
