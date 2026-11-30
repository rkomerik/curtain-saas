import { TenantEntity } from '../../../core/types/api.types';

export enum ProductionStatus {
  Pending = 0,
  InProgress = 1,
  Completed = 2,
  Delayed = 3,
  Cancelled = 4,
}

export interface ProductionOrder extends TenantEntity {
  orderId: number;
  orderNumber: string;
  customerName: string;
  startDate?: string;
  expectedCompletionDate?: string;
  actualCompletionDate?: string;
  status: ProductionStatus;
  notes?: string;
  items: ProductionItem[];
}

export interface ProductionItem {
  id: number;
  productName: string;
  quantity: number;
  completedQuantity: number;
  widthCm?: number;
  heightCm?: number;
}

export interface CreateProductionOrderRequest {
  orderId: number;
  startDate?: string;
  expectedCompletionDate?: string;
  notes?: string;
}

export interface UpdateProductionStatusRequest {
  status: ProductionStatus;
  actualCompletionDate?: string;
  notes?: string;
}

export interface UpdateProductionItemProgressRequest {
  itemId: number;
  completedQuantity: number;
}
