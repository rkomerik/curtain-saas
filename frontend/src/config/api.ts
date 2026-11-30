export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api',
  timeout: 30000,
};

export const ENDPOINTS = {
  // Auth
  auth: {
    register: '/auth/register',
    login: '/auth/login',
  },
  
  // Customers
  customers: {
    list: '/customers',
    create: '/customers',
    getById: (id: string) => `/customers/${id}`,
    timeline: (id: string) => `/customers/${id}/timeline`,
  },
  
  // Products
  products: {
    list: '/products',
    create: '/products',
    getById: (id: string) => `/products/${id}`,
  },
  
  // Measurements
  measurements: {
    byCustomer: (customerId: string) => `/measurements/customer/${customerId}`,
    create: '/measurements',
  },
  
  // Quotations
  quotations: {
    list: '/quotations',
    fromMeasurement: '/quotations/from-measurement',
  },
  
  // Orders
  orders: {
    list: '/orders',
    fromQuotation: '/orders/from-quotation',
    updateStatus: (id: string) => `/orders/${id}/status`,
  },
  
  // Inventory
  inventory: {
    list: '/inventory',
    createItem: '/inventory/items',
    createTransaction: '/inventory/transactions',
  },
  
  // Finance
  finance: {
    invoices: '/finance/invoices',
    payments: '/finance/payments',
    outstandingBalances: '/finance/outstanding-balances',
  },
  
  // Production
  production: {
    dashboard: '/production/dashboard',
    start: '/production/start',
    complete: '/production/complete',
  },
  
  // Installations
  installations: {
    list: '/installations',
    schedule: '/installations',
    complete: (id: string) => `/installations/${id}/complete`,
  },
  
  // Reports
  reports: {
    dashboard: '/reports/dashboard',
  },
};
