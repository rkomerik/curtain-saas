import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import { Product, CreateProductRequest, UpdateProductRequest } from '../types';

export const productsService = {
  async getAll(): Promise<Product[]> {
    return apiClient.get<Product[]>(API_ENDPOINTS.PRODUCTS);
  },

  async getById(id: number): Promise<Product> {
    return apiClient.get<Product>(`${API_ENDPOINTS.PRODUCTS}/${id}`);
  },

  async create(data: CreateProductRequest): Promise<Product> {
    return apiClient.post<Product>(API_ENDPOINTS.PRODUCTS, data);
  },

  async update(id: number, data: UpdateProductRequest): Promise<Product> {
    return apiClient.put<Product>(`${API_ENDPOINTS.PRODUCTS}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.PRODUCTS}/${id}`);
  },

  async search(query: string): Promise<Product[]> {
    return apiClient.get<Product[]>(`${API_ENDPOINTS.PRODUCTS}/search?q=${query}`);
  },
};
