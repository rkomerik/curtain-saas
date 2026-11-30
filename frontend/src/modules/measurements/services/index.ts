import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import { Measurement, CreateMeasurementRequest } from '../types';

export const measurementsService = {
  async getAll(): Promise<Measurement[]> {
    return apiClient.get<Measurement[]>(API_ENDPOINTS.MEASUREMENTS);
  },

  async getById(id: number): Promise<Measurement> {
    return apiClient.get<Measurement>(`${API_ENDPOINTS.MEASUREMENTS}/${id}`);
  },

  async getByCustomerId(customerId: number): Promise<Measurement[]> {
    return apiClient.get<Measurement[]>(`${API_ENDPOINTS.MEASUREMENTS}/customer/${customerId}`);
  },

  async create(data: CreateMeasurementRequest): Promise<Measurement> {
    return apiClient.post<Measurement>(API_ENDPOINTS.MEASUREMENTS, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.MEASUREMENTS}/${id}`);
  },
};
