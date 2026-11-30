import { TenantEntity } from '../../../core/types/api.types';

export enum ProductType {
  Tulle = 0,
  RollerBlind = 1,
  ZebraBlind = 2,
  Curtain = 3,
  PleatedBlind = 4,
  VenetianBlind = 5,
}

export interface Product extends TenantEntity {
  name: string;
  code: string;
  type: ProductType;
  description?: string;
  unitPrice: number;
  unit: string;
  laborCostPerUnit: number;
  isActive: boolean;
}

export interface CreateProductRequest {
  name: string;
  code: string;
  type: ProductType;
  description?: string;
  unitPrice: number;
  unit: string;
  laborCostPerUnit: number;
}

export interface UpdateProductRequest extends CreateProductRequest {}
