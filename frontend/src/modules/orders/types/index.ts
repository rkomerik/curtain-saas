import { TenantEntity } from '../../../core/types/api.types';

export enum OrderStatus {
  Pending = 0,
  Confirmed = 1,
  InProduction = 2,
  Ready = 3,
  Installed = 4,
  Completed = 5,
  Cancelled = 6,
}

export interface Order extends TenantEntity {
  orderNumber: string;
  customerId: number;
  quotationId?: number;
  orderDate: string;
  expectedDeliveryDate?: string;
  status: OrderStatus;
  totalAmount: number;
  notes?: string;
  orderLines: OrderLine[];
}

export interface OrderLine {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  widthCm?: number;
  heightCm?: number;
}

export interface CreateOrderRequest {
  customerId: number;
  quotationId?: number;
  orderDate: string;
  expectedDeliveryDate?: string;
  notes?: string;
  orderLines: CreateOrderLineRequest[];
}

export interface CreateOrderLineRequest {
  productId: number;
  quantity: number;
  unitPrice: number;
  widthCm?: number;
  heightCm?: number;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  notes?: string;
}
