import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import {
  Invoice,
  Payment,
  CreateInvoiceRequest,
  UpdateInvoiceStatusRequest,
  CreatePaymentRequest,
} from '../types';

export const invoicesService = {
  async getAll(): Promise<Invoice[]> {
    return apiClient.get<Invoice[]>(API_ENDPOINTS.INVOICES);
  },

  async getById(id: number): Promise<Invoice> {
    return apiClient.get<Invoice>(`${API_ENDPOINTS.INVOICES}/${id}`);
  },

  async getByCustomerId(customerId: number): Promise<Invoice[]> {
    return apiClient.get<Invoice[]>(`${API_ENDPOINTS.INVOICES}/customer/${customerId}`);
  },

  async create(data: CreateInvoiceRequest): Promise<Invoice> {
    return apiClient.post<Invoice>(API_ENDPOINTS.INVOICES, data);
  },

  async updateStatus(id: number, data: UpdateInvoiceStatusRequest): Promise<Invoice> {
    return apiClient.patch<Invoice>(`${API_ENDPOINTS.INVOICES}/${id}/status`, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.INVOICES}/${id}`);
  },
};

export const paymentsService = {
  async getAll(): Promise<Payment[]> {
    return apiClient.get<Payment[]>(API_ENDPOINTS.PAYMENTS);
  },

  async getById(id: number): Promise<Payment> {
    return apiClient.get<Payment>(`${API_ENDPOINTS.PAYMENTS}/${id}`);
  },

  async getByInvoiceId(invoiceId: number): Promise<Payment[]> {
    return apiClient.get<Payment[]>(`${API_ENDPOINTS.PAYMENTS}/invoice/${invoiceId}`);
  },

  async create(data: CreatePaymentRequest): Promise<Payment> {
    return apiClient.post<Payment>(API_ENDPOINTS.PAYMENTS, data);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`${API_ENDPOINTS.PAYMENTS}/${id}`);
  },
};
