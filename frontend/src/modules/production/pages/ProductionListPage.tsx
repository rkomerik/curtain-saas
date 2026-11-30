import React from 'react';
import { Link } from 'react-router-dom';
import { useProductionOrders } from '../hooks';
import { ProductionStatus, ProductionOrder, ProductionItem } from '../types';
import { formatDate } from '../../../core/utils/formatters';

const statusLabels: Record<ProductionStatus, { label: string; color: string }> = {
  [ProductionStatus.Pending]: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  [ProductionStatus.InProgress]: { label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
  [ProductionStatus.Completed]: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  [ProductionStatus.Delayed]: { label: 'Delayed', color: 'bg-red-100 text-red-800' },
  [ProductionStatus.Cancelled]: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
};

export const ProductionListPage: React.FC = () => {
  const { orders: productionOrders, loading, error } = useProductionOrders();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Production</h1>
          <p className="mt-1 text-sm text-gray-500">Track production orders</p>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"><p className="text-red-800">{error}</p></div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {productionOrders.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-lg">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No production orders</h3>
          </div>
        ) : (
          productionOrders.map((order: ProductionOrder) => {
            const completedItems = order.items.reduce((sum: number, it: ProductionItem) => sum + it.completedQuantity, 0);
            const totalItems = order.items.reduce((sum: number, it: ProductionItem) => sum + it.quantity, 0);
            const progress = totalItems > 0 ? (completedItems / totalItems * 100) : 0;
            return (
            <Link key={order.id} to={`/production/${order.id}`}>
              <div className="bg-white shadow-md rounded-lg p-6 cursor-pointer hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">Order #{order.orderNumber}</h3>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusLabels[order.status].color}`}>
                    {statusLabels[order.status].label}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">Customer: {order.customerName}</p>
                <div className="mb-3">
                  <div className="flex justify-between text-xs font-medium text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-indigo-600 h-2 rounded-full" style={{width: `${progress}%`}}></div></div>
                </div>
                <div className="text-xs text-gray-500">
                  {order.expectedCompletionDate && <p>Expected: {formatDate(order.expectedCompletionDate)}</p>}
                  <p className="mt-1">Items: {order.items.length}</p>
                </div>
              </div>
            </Link>
            );
          })
        )}
      </div>
    </div>
  );
};
