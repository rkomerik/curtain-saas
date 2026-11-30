import { TenantEntity } from '../../../core/types/api.types';

export enum InstallationStatus {
  Scheduled = 0,
  InProgress = 1,
  Completed = 2,
  Cancelled = 3,
  Rescheduled = 4,
}

export interface Installation extends TenantEntity {
  orderId: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  address: string;
  scheduledDate: string;
  completedDate?: string;
  status: InstallationStatus;
  technicianName?: string;
  notes?: string;
}

export interface CreateInstallationRequest {
  orderId: number;
  scheduledDate: string;
  technicianName?: string;
  notes?: string;
}

export interface UpdateInstallationRequest {
  scheduledDate?: string;
  status?: InstallationStatus;
  completedDate?: string;
  technicianName?: string;
  notes?: string;
}
