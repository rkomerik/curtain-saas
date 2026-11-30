import { TenantEntity } from '../../../core/types/api.types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  tenantName: string;
  subdomain: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  tenantId: string;
  email: string;
  role: string;
  fullName?: string;
}

export interface User extends TenantEntity {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export enum UserRole {
  Owner = 0,
  Manager = 1,
  Sales = 2,
  ProductionStaff = 3,
  Installer = 4,
}
