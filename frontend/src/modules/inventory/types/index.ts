import { TenantEntity } from '../../../core/types/api.types';

export enum InventoryTransactionType {
  Purchase = 0,
  Sale = 1,
  Adjustment = 2,
  Return = 3,
}

export interface InventoryItem extends TenantEntity {
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  location?: string;
  minStockLevel?: number;
}

export interface InventoryTransaction extends TenantEntity {
  inventoryItemId: number;
  transactionType: InventoryTransactionType;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  referenceNumber?: string;
  notes?: string;
  transactionDate: string;
}

export interface CreateInventoryItemRequest {
  productId: number;
  quantity: number;
  unitPrice: number;
  location?: string;
  minStockLevel?: number;
}

export interface UpdateInventoryItemRequest {
  quantity?: number;
  unitPrice?: number;
  location?: string;
  minStockLevel?: number;
}

export interface CreateInventoryTransactionRequest {
  inventoryItemId: number;
  transactionType: InventoryTransactionType;
  quantity: number;
  unitPrice: number;
  referenceNumber?: string;
  notes?: string;
}
