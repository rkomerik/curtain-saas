export interface SalesReport {
  period: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  topProducts: TopProduct[];
  salesByStatus: SalesByStatus[];
  salesTrend: SalesTrend[];
}

export interface TopProduct {
  productId: number;
  productName: string;
  quantity: number;
  revenue: number;
}

export interface SalesByStatus {
  status: string;
  count: number;
  percentage: number;
}

export interface SalesTrend {
  date: string;
  revenue: number;
  orderCount: number;
}

export interface ProductionReport {
  period: string;
  totalProduction: number;
  completedOrders: number;
  pendingOrders: number;
  productionByStatus: ProductionByStatus[];
  productionEfficiency: number;
}

export interface ProductionByStatus {
  status: string;
  count: number;
  percentage: number;
}

export interface FinancialReport {
  period: string;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  outstandingInvoices: number;
  paidInvoices: number;
  revenueByMonth: RevenueByMonth[];
}

export interface RevenueByMonth {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface InventoryReport {
  totalItems: number;
  totalValue: number;
  lowStockItems: LowStockItem[];
  inventoryTurnover: number;
}

export interface LowStockItem {
  productId: number;
  productName: string;
  currentStock: number;
  minStockLevel: number;
}

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  customerId?: number;
  productId?: number;
}
