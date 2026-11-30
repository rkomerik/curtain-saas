export type OrderStatus = 
  | 'Draft'
  | 'Quotation'
  | 'Confirmed'
  | 'Production'
  | 'Ready'
  | 'Installation'
  | 'Completed'
  | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  expectedDeliveryDate?: string;
}

export interface OrderLine {
  id: string;
  productName: string;
  quantity: number;
  width: number;
  height: number;
  squareMeters: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderDetails extends Order {
  lines: OrderLine[];
  statusHistory: OrderStatusHistory[];
}

export interface OrderStatusHistory {
  status: OrderStatus;
  changedAt: string;
  changedBy: string;
  notes?: string;
}
