import { TenantEntity } from '../../../core/types/api.types';

export enum QuotationStatus {
  Draft = 0,
  Sent = 1,
  Accepted = 2,
  Rejected = 3,
  Expired = 4,
}

export interface Quotation extends TenantEntity {
  quotationNumber: string;
  customerId: number;
  measurementId?: number;
  quotationDate: string;
  validUntil: string;
  status: QuotationStatus;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  quotationLines: QuotationLine[];
}

export interface QuotationLine {
  id: number;
  productId: number;
  productName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  widthCm?: number;
  heightCm?: number;
}

export interface CreateQuotationRequest {
  customerId: number;
  measurementId?: number;
  quotationDate: string;
  validUntil: string;
  notes?: string;
  quotationLines: CreateQuotationLineRequest[];
}

export interface CreateQuotationLineRequest {
  productId: number;
  description?: string;
  quantity: number;
  unitPrice: number;
  widthCm?: number;
  heightCm?: number;
}

export interface UpdateQuotationStatusRequest {
  status: QuotationStatus;
}
