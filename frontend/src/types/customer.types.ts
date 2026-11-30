export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  location?: string;
  createdAt: string;
}

export interface CreateCustomerRequest {
  name: string;
  phone: string;
  email: string;
  address: string;
  location?: string;
}

export interface CustomerTimeline {
  customerId: string;
  customerName: string;
  events: TimelineEvent[];
}

export interface TimelineEvent {
  id: string;
  type: 'Measurement' | 'Quotation' | 'Order' | 'Installation' | 'Payment';
  description: string;
  date: string;
  status?: string;
}
