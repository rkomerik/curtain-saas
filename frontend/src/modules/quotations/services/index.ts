import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import { Quotation, CreateQuotationRequest, UpdateQuotationStatusRequest } from '../types';

export const quotationsService = {
  async getAll(): Promise<Quotation[]> {
    return apiClient.get<Quotation[]>(API_ENDPOINTS.QUOTATIONS);
  },

  async getById(id: number): Promise<Quotation> {
    return apiClient.get<Quotation>(`${API_ENDPOINTS.QUOTATIONS}/${id}`);
  },

  async getByCustomerId(customerId: number): Promise<Quotation[]> {
    return apiClient.get<Quotation[]>(`${API_ENDPOINTS.QUOTATIONS}/customer/${customerId}`);
  },

  async create(data: CreateQuotationRequest): Promise<Quotation> {
    return apiClient.post<Quotation>(API_ENDPOINTS.QUOTATIONS, data);
  },

  async updateStatus(id: number, data: UpdateQuotationStatusRequest): Promise<Quotation> {
    return apiClient.patch<Quotation>(`${API_ENDPOINTS.QUOTATIONS}/${id}/status`, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.QUOTATIONS}/${id}`);
  },
};
