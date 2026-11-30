import { TenantEntity } from '../../../core/types/api.types';

export interface Customer extends TenantEntity {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  notes?: string;
}

export interface CreateCustomerRequest {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  notes?: string;
}

export interface UpdateCustomerRequest extends CreateCustomerRequest {}
