import { TenantEntity } from '../../../core/types/api.types';

export enum InvoiceStatus {
  Draft = 0,
  Sent = 1,
  Paid = 2,
  Overdue = 3,
  Cancelled = 4,
}

export enum PaymentMethod {
  Cash = 0,
  BankTransfer = 1,
  CreditCard = 2,
  Check = 3,
}

export interface Invoice extends TenantEntity {
  invoiceNumber: string;
  customerId: number;
  orderId?: number;
  invoiceDate: string;
  dueDate: string;
  status: InvoiceStatus;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  notes?: string;
  invoiceLines: InvoiceLine[];
}

export interface InvoiceLine {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Payment extends TenantEntity {
  invoiceId: number;
  paymentDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
}

export interface CreateInvoiceRequest {
  customerId: number;
  orderId?: number;
  invoiceDate: string;
  dueDate: string;
  notes?: string;
  invoiceLines: CreateInvoiceLineRequest[];
}

export interface CreateInvoiceLineRequest {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface UpdateInvoiceStatusRequest {
  status: InvoiceStatus;
}

export interface CreatePaymentRequest {
  invoiceId: number;
  paymentDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
}
