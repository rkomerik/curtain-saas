export type ProductType = 
  | 'Tulle'
  | 'RollerBlind'
  | 'ZebraBlind'
  | 'Curtain'
  | 'PleatedBlind'
  | 'VenetianBlind';

export interface Product {
  id: string;
  type: ProductType;
  name: string;
  pricePerSqM: number;
  laborCost: number;
  minWidth?: number;
  minHeight?: number;
  description?: string;
}

export interface CreateProductRequest {
  type: ProductType;
  name: string;
  pricePerSqM: number;
  laborCost: number;
  minWidth?: number;
  minHeight?: number;
  description?: string;
}
