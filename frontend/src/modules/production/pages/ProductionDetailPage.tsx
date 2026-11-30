import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProductionOrder } from '../hooks';
import { ProductionStatus, ProductionItem } from '../types';
import { formatDate } from '../../../core/utils/formatters';

const statusLabels: Record<ProductionStatus, { label: string; color: string }> = {
  [ProductionStatus.Pending]: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  [ProductionStatus.InProgress]: { label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
  [ProductionStatus.Completed]: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  [ProductionStatus.Delayed]: { label: 'Delayed', color: 'bg-red-100 text-red-800' },
  [ProductionStatus.Cancelled]: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
};

export const ProductionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { order: productionOrder, loading, error } = useProductionOrder(Number(id));
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<ProductionStatus>(ProductionStatus.Pending);

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  if (error || !productionOrder) {
    return <div className="bg-red-50 border border-red-200 rounded-lg p-4"><p className="text-red-800">Error: {error || 'Not found'}</p></div>;
  }

  const completedItems = productionOrder.items.reduce((sum, it) => sum + it.completedQuantity, 0);
  const totalItems = productionOrder.items.reduce((sum, it) => sum + it.quantity, 0);
  const progress = totalItems > 0 ? (completedItems / totalItems * 100) : 0;

  return (
    <div>
      <nav className="flex mb-4"><ol className="inline-flex items-center space-x-1"><li><Link to="/production" className="text-indigo-600">Production</Link></li><li><span className="mx-2">/</span>Order #{productionOrder.orderNumber}</li></ol></nav>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Production Order #{productionOrder.orderNumber}</h1>
          <p className="mt-1 text-sm text-gray-500">{productionOrder.customerName}</p>
        </div>
        <button onClick={() => { setNewStatus(productionOrder.status); setShowStatusModal(true); }} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Update Status</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Order Information</h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-gray-500">Status</dt><dd><span className={`px-2 py-1 text-xs rounded-full ${statusLabels[productionOrder.status].color}`}>{statusLabels[productionOrder.status].label}</span></dd></div>
              <div><dt className="text-gray-500">Expected Completion</dt><dd>{productionOrder.expectedCompletionDate ? formatDate(productionOrder.expectedCompletionDate) : '-'}</dd></div>
              {productionOrder.actualCompletionDate && <div className="col-span-2"><dt className="text-gray-500">Actual Completion</dt><dd>{formatDate(productionOrder.actualCompletionDate)}</dd></div>}
            </dl>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Production Items ({productionOrder.items.length})</h2>
            <div className="space-y-4">
              {productionOrder.items.map((item: ProductionItem) => {
                const itemProgress = item.quantity > 0 ? (item.completedQuantity / item.quantity * 100) : 0;
                return (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900">{item.productName}</h4>
                    <span className="text-sm text-gray-600">{item.completedQuantity} / {item.quantity}</span>
                  </div>
                  {item.widthCm && item.heightCm && <p className="text-xs text-gray-500 mb-2">{item.widthCm} × {item.heightCm} cm</p>}
                  <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-green-600 h-2 rounded-full" style={{width: `${itemProgress}%`}}></div></div>
                </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Overall Progress</h3>
            <div className="text-4xl font-bold text-blue-600 mb-2">{Math.round(progress)}%</div>
            <div className="w-full bg-blue-200 rounded-full h-3"><div className="bg-blue-600 h-3 rounded-full" style={{width: `${progress}%`}}></div></div>
            <p className="text-sm text-gray-600 mt-3">{completedItems} of {totalItems} items completed</p>
          </div>
        </div>
      </div>

      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Update Status</h3>
            <select value={newStatus} onChange={(e) => setNewStatus(Number(e.target.value) as ProductionStatus)} className="w-full px-3 py-2 border rounded-lg mb-4">
              {Object.entries(statusLabels).map(([v, {label}]) => <option key={v} value={v}>{label}</option>)}
            </select>
            <div className="flex gap-3">
              <button onClick={() => setShowStatusModal(false)} className="flex-1 px-4 py-2 border rounded-lg">Cancel</button>
              <button onClick={() => setShowStatusModal(false)} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg">Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
