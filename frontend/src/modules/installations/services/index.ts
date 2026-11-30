import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import { Installation, CreateInstallationRequest, UpdateInstallationRequest } from '../types';

export const installationsService = {
  async getAll(): Promise<Installation[]> {
    return apiClient.get<Installation[]>(API_ENDPOINTS.INSTALLATIONS);
  },

  async getById(id: number): Promise<Installation> {
    return apiClient.get<Installation>(`${API_ENDPOINTS.INSTALLATIONS}/${id}`);
  },

  async create(data: CreateInstallationRequest): Promise<Installation> {
    return apiClient.post<Installation>(API_ENDPOINTS.INSTALLATIONS, data);
  },

  async update(id: number, data: UpdateInstallationRequest): Promise<Installation> {
    return apiClient.put<Installation>(`${API_ENDPOINTS.INSTALLATIONS}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.INSTALLATIONS}/${id}`);
  },
};
