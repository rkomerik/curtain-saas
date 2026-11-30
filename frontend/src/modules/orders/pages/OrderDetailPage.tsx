import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useOrder, useOrderMutations } from '../hooks';
import { OrderStatus } from '../types';
import { formatDate, formatCurrency } from '../../../core/utils/formatters';

const statusLabels: Record<OrderStatus, { label: string; color: string }> = {
  [OrderStatus.Pending]: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  [OrderStatus.Confirmed]: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  [OrderStatus.InProduction]: { label: 'In Production', color: 'bg-purple-100 text-purple-800' },
  [OrderStatus.Ready]: { label: 'Ready', color: 'bg-green-100 text-green-800' },
  [OrderStatus.Installed]: { label: 'Installed', color: 'bg-indigo-100 text-indigo-800' },
  [OrderStatus.Completed]: { label: 'Completed', color: 'bg-gray-100 text-gray-800' },
  [OrderStatus.Cancelled]: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
};

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { order, loading, error } = useOrder(Number(id));
  const { deleteOrder, updateOrderStatus } = useOrderMutations();
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>(OrderStatus.Pending);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await deleteOrder(Number(id));
        navigate('/orders');
      } catch (err) {
        alert('Failed to delete order');
      }
    }
  };

  const handleStatusUpdate = async () => {
    try {
      await updateOrderStatus(Number(id), { status: newStatus });
      setShowStatusModal(false);
      window.location.reload();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error || 'Order not found'}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex mb-4" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li>
            <Link to="/orders" className="text-gray-700 hover:text-indigo-600">
              Orders
            </Link>
          </li>
          <li>
            <span className="text-gray-400 mx-2">/</span>
            <span className="text-gray-500">Order #{order.orderNumber}</span>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-gray-500">Created on {formatDate(order.orderDate)}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setNewStatus(order.status); setShowStatusModal(true); }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Update Status
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Information */}
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Order Information</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Customer ID</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  <Link to={`/customers/${order.customerId}`} className="text-indigo-600 hover:text-indigo-800">
                    #{order.customerId}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusLabels[order.status].color}`}>
                    {statusLabels[order.status].label}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Order Date</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(order.orderDate)}</dd>
              </div>
              {order.expectedDeliveryDate && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Expected Delivery</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formatDate(order.expectedDeliveryDate)}</dd>
                </div>
              )}
              {order.quotationId && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Quotation</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    <Link to={`/quotations/${order.quotationId}`} className="text-indigo-600 hover:text-indigo-800">
                      #{order.quotationId}
                    </Link>
                  </dd>
                </div>
              )}
              {order.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-gray-500">Notes</dt>
                  <dd className="mt-1 text-sm text-gray-900">{order.notes}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Order Lines */}
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Order Items</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dimensions</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {order.orderLines.map((line) => (
                    <tr key={line.id}>
                      <td className="px-4 py-3 text-sm text-gray-900">{line.productName}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {line.widthCm && line.heightCm 
                          ? `${line.widthCm} × ${line.heightCm} cm` 
                          : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 text-right">{line.quantity}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 text-right">{formatCurrency(line.unitPrice)}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{formatCurrency(line.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={4} className="px-4 py-3 text-sm font-bold text-gray-900 text-right">Total:</td>
                    <td className="px-4 py-3 text-sm font-bold text-indigo-600 text-right">{formatCurrency(order.totalAmount)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Link
                to={`/production?orderId=${id}`}
                className="block w-full px-4 py-2 text-center bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                View Production
              </Link>
              <Link
                to={`/installations?orderId=${id}`}
                className="block w-full px-4 py-2 text-center bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Schedule Installation
              </Link>
              <Link
                to={`/finance/invoices/create?orderId=${id}`}
                className="block w-full px-4 py-2 text-center bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Create Invoice
              </Link>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Order Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Items:</span>
                <span className="text-sm font-semibold">{order.orderLines.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Quantity:</span>
                <span className="text-sm font-semibold">
                  {order.orderLines.reduce((sum, line) => sum + line.quantity, 0)}
                </span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="text-sm font-medium text-gray-900">Total Amount:</span>
                <span className="text-lg font-bold text-indigo-600">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Update Order Status</h3>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(Number(e.target.value) as OrderStatus)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
            >
              {Object.entries(statusLabels).map(([value, { label }]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <div className="flex gap-3">
              <button
                onClick={() => setShowStatusModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
