import { apiClient } from '../../../core/api/client';
import { API_ENDPOINTS } from '../../../core/constants';
import {
  SalesReport,
  ProductionReport,
  FinancialReport,
  InventoryReport,
  ReportFilters,
} from '../types';

export const reportsService = {
  async getSalesReport(filters?: ReportFilters): Promise<SalesReport> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.customerId) params.append('customerId', filters.customerId.toString());
    
    const url = `${API_ENDPOINTS.REPORTS}/sales${params.toString() ? `?${params.toString()}` : ''}`;
    return apiClient.get<SalesReport>(url);
  },

  async getProductionReport(filters?: ReportFilters): Promise<ProductionReport> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    
    const url = `${API_ENDPOINTS.REPORTS}/production${params.toString() ? `?${params.toString()}` : ''}`;
    return apiClient.get<ProductionReport>(url);
  },

  async getFinancialReport(filters?: ReportFilters): Promise<FinancialReport> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    
    const url = `${API_ENDPOINTS.REPORTS}/financial${params.toString() ? `?${params.toString()}` : ''}`;
    return apiClient.get<FinancialReport>(url);
  },

  async getInventoryReport(): Promise<InventoryReport> {
    return apiClient.get<InventoryReport>(`${API_ENDPOINTS.REPORTS}/inventory`);
  },
};
