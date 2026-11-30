import { apiService } from './api.service';
import { ENDPOINTS } from '../config/api';
import type { Customer, CreateCustomerRequest, CustomerTimeline } from '../types/customer.types';

class CustomerService {
  async getCustomers(): Promise<Customer[]> {
    return apiService.get<Customer[]>(ENDPOINTS.customers.list);
  }

  async createCustomer(data: CreateCustomerRequest): Promise<string> {
    return apiService.post<string>(ENDPOINTS.customers.create, data);
  }

  async getCustomerTimeline(customerId: string): Promise<CustomerTimeline> {
    return apiService.get<CustomerTimeline>(
      ENDPOINTS.customers.timeline(customerId)
    );
  }
}

export const customerService = new CustomerService();
