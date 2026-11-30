import React, { useState } from 'react';
import { useSalesReport, useProductionReport, useFinancialReport, useInventoryReport } from '../hooks';
import { formatCurrency } from '../../../core/utils/formatters';
import { TopProduct, LowStockItem } from '../types';

export const ReportsPage: React.FC = () => {
  const { report: salesReport, loading: salesLoading } = useSalesReport();
  const { report: productionReport, loading: prodLoading } = useProductionReport();
  const { report: financialReport, loading: finLoading } = useFinancialReport();
  const { report: inventoryReport, loading: invLoading } = useInventoryReport();
  const loading = salesLoading || prodLoading || finLoading || invLoading;
  const error = null;
  const [activeTab, setActiveTab] = useState<'sales' | 'production' | 'financial' | 'inventory'>('sales');

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
        <p className="text-gray-500">Comprehensive business analytics and reports</p>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"><p className="text-red-800">{error}</p></div>}

      <div className="mb-6 border-b border-gray-200">
        <div className="flex space-x-8">
          <button onClick={() => setActiveTab('sales')} className={`px-4 py-3 font-medium border-b-2 ${activeTab === 'sales' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>Sales</button>
          <button onClick={() => setActiveTab('production')} className={`px-4 py-3 font-medium border-b-2 ${activeTab === 'production' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>Production</button>
          <button onClick={() => setActiveTab('financial')} className={`px-4 py-3 font-medium border-b-2 ${activeTab === 'financial' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>Financial</button>
          <button onClick={() => setActiveTab('inventory')} className={`px-4 py-3 font-medium border-b-2 ${activeTab === 'inventory' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>Inventory</button>
        </div>
      </div>

      {activeTab === 'sales' && salesReport && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white shadow-md rounded-lg p-6">
              <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(salesReport.totalRevenue)}</p>
              <p className="text-xs text-gray-500 mt-2">From {salesReport.totalOrders} orders</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-6">
              <p className="text-sm text-gray-600 mb-1">Average Order Value</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(salesReport.averageOrderValue)}</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-6">
              <p className="text-sm text-gray-600 mb-1">Total Orders</p>
              <p className="text-3xl font-bold text-gray-900">{salesReport.totalOrders}</p>
            </div>
          </div>

          {salesReport.topProducts && salesReport.topProducts.length > 0 && (
            <div className="bg-white shadow-md rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Top Products</h3>
              <div className="space-y-3">
                {salesReport.topProducts.slice(0, 5).map((product: TopProduct, idx: number) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">{idx + 1}. {product.productName}</span>
                    <span className="text-sm font-semibold text-gray-900">{product.quantity} units</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {salesReport.salesByStatus && salesReport.salesByStatus.length > 0 && (
            <div className="bg-white shadow-md rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Orders by Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {salesReport.salesByStatus.map((statusData) => (
                  <div key={statusData.status} className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">{statusData.count}</p>
                    <p className="text-sm text-gray-600 capitalize">{statusData.status}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'production' && productionReport && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <p className="text-sm text-gray-600 mb-1">Total Production</p>
            <p className="text-3xl font-bold text-gray-900">{productionReport.totalProduction}</p>
          </div>
          <div className="bg-white shadow-md rounded-lg p-6">
            <p className="text-sm text-gray-600 mb-1">Completed Orders</p>
            <p className="text-3xl font-bold text-gray-900">{productionReport.completedOrders}</p>
          </div>
          <div className="bg-white shadow-md rounded-lg p-6">
            <p className="text-sm text-gray-600 mb-1">Pending Orders</p>
            <p className="text-3xl font-bold text-indigo-600">{productionReport.pendingOrders}</p>
          </div>
        </div>
      )}

      {activeTab === 'financial' && financialReport && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <p className="text-sm text-green-600 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-green-900">{formatCurrency(financialReport.totalRevenue)}</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <p className="text-sm text-red-600 mb-1">Total Expenses</p>
              <p className="text-3xl font-bold text-red-900">{formatCurrency(financialReport.totalExpenses)}</p>
            </div>
            <div className={`${financialReport.netProfit > 0 ? 'bg-blue-50 border border-blue-200' : 'bg-red-50 border border-red-200'} rounded-lg p-6`}>
              <p className={`text-sm ${financialReport.netProfit > 0 ? 'text-blue-600' : 'text-red-600'} mb-1`}>Net Profit</p>
              <p className={`text-3xl font-bold ${financialReport.netProfit > 0 ? 'text-blue-900' : 'text-red-900'}`}>{formatCurrency(financialReport.netProfit)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white shadow-md rounded-lg p-6">
              <p className="text-sm text-gray-600 mb-1">Profit Margin</p>
              <p className="text-3xl font-bold text-gray-900">{(financialReport.profitMargin * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-6">
              <p className="text-sm text-gray-600 mb-1">Outstanding Invoices</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(financialReport.outstandingInvoices)}</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'inventory' && inventoryReport && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white shadow-md rounded-lg p-6">
              <p className="text-sm text-gray-600 mb-1">Total Inventory Items</p>
              <p className="text-3xl font-bold text-gray-900">{inventoryReport.totalItems}</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-6">
              <p className="text-sm text-gray-600 mb-1">Total Inventory Value</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(inventoryReport.totalValue)}</p>
            </div>
          </div>

          {inventoryReport.lowStockItems && inventoryReport.lowStockItems.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-red-900">⚠️ Low Stock Items ({inventoryReport.lowStockItems.length})</h3>
              <div className="space-y-2">
                {inventoryReport.lowStockItems.slice(0, 5).map((item: LowStockItem, idx: number) => (
                  <div key={idx} className="flex justify-between items-center bg-white p-3 rounded">
                    <span className="text-sm text-gray-700">{item.productName}</span>
                    <span className="text-sm font-semibold text-red-600">{item.currentStock} remaining</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
