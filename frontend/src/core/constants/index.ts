// API Base URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7001/api';

// App Information
export const APP_NAME = 'Curtain SaaS';
export const APP_VERSION = '1.0.0';

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER_ID: 'userId',
  TENANT_ID: 'tenantId',
  REFRESH_TOKEN: 'refreshToken',
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
  },
  CUSTOMERS: '/customers',
  PRODUCTS: '/products',
  MEASUREMENTS: '/measurements',
  QUOTATIONS: '/quotations',
  ORDERS: '/orders',
  INVENTORY: '/inventory',
  PRODUCTION: '/production',
  INSTALLATIONS: '/installations',
  INVOICES: '/invoices',
  PAYMENTS: '/payments',
  REPORTS: '/reports',
} as const;

// User Roles
export const USER_ROLES = {
  OWNER: 0,
  MANAGER: 1,
  SALES: 2,
  PRODUCTION_STAFF: 3,
  INSTALLER: 4,
} as const;

// Order Status
export const ORDER_STATUS = {
  PENDING: 0,
  CONFIRMED: 1,
  IN_PRODUCTION: 2,
  READY: 3,
  INSTALLED: 4,
  COMPLETED: 5,
  CANCELLED: 6,
} as const;

// Quotation Status
export const QUOTATION_STATUS = {
  DRAFT: 0,
  SENT: 1,
  ACCEPTED: 2,
  REJECTED: 3,
  EXPIRED: 4,
} as const;

// Product Types
export const PRODUCT_TYPES = {
  TULLE: 0,
  ROLLER_BLIND: 1,
  ZEBRA_BLIND: 2,
  CURTAIN: 3,
  PLEATED_BLIND: 4,
  VENETIAN_BLIND: 5,
} as const;

// Production Status
export const PRODUCTION_STATUS = {
  PENDING: 0,
  IN_PROGRESS: 1,
  QUALITY_CHECK: 2,
  COMPLETED: 3,
  ON_HOLD: 4,
} as const;

// Invoice Status
export const INVOICE_STATUS = {
  DRAFT: 0,
  SENT: 1,
  PARTIALLY_PAID: 2,
  PAID: 3,
  OVERDUE: 4,
  CANCELLED: 5,
} as const;

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// Date Formats
export const DATE_FORMAT = 'DD/MM/YYYY';
export const DATETIME_FORMAT = 'DD/MM/YYYY HH:mm';
export const TIME_FORMAT = 'HH:mm';
