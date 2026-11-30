import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuotation, useQuotationMutations } from '../hooks';
import { QuotationStatus } from '../types';
import { formatDate, formatCurrency } from '../../../core/utils/formatters';

const statusLabels: Record<QuotationStatus, { label: string; color: string }> = {
  [QuotationStatus.Draft]: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  [QuotationStatus.Sent]: { label: 'Sent', color: 'bg-blue-100 text-blue-800' },
  [QuotationStatus.Accepted]: { label: 'Accepted', color: 'bg-green-100 text-green-800' },
  [QuotationStatus.Rejected]: { label: 'Rejected', color: 'bg-red-100 text-red-800' },
  [QuotationStatus.Expired]: { label: 'Expired', color: 'bg-orange-100 text-orange-800' },
};

export const QuotationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { quotation, loading, error } = useQuotation(Number(id));
  const { deleteQuotation } = useQuotationMutations();
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<QuotationStatus>(QuotationStatus.Draft);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this quotation?')) {
      try {
        await deleteQuotation(Number(id));
        navigate('/quotations');
      } catch (err) {
        alert('Failed to delete quotation');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !quotation) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error || 'Quotation not found'}</p>
      </div>
    );
  }

  return (
    <div>
      <nav className="flex mb-4">
        <ol className="inline-flex items-center space-x-1">
          <li><Link to="/quotations" className="text-indigo-600">Quotations</Link></li>
          <li><span className="mx-2">/</span>{quotation.quotationNumber}</li>
        </ol>
      </nav>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quotation #{quotation.quotationNumber}</h1>
          <p className="mt-1 text-sm text-gray-500">Created {formatDate(quotation.quotationDate)}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setNewStatus(quotation.status); setShowStatusModal(true); }} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Update Status</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Quotation Information</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div><dt className="text-sm text-gray-500">Customer</dt><dd className="text-sm font-medium">#{quotation.customerId}</dd></div>
              <div><dt className="text-sm text-gray-500">Status</dt><dd><span className={`px-2 py-1 text-xs rounded-full ${statusLabels[quotation.status].color}`}>{statusLabels[quotation.status].label}</span></dd></div>
              <div><dt className="text-sm text-gray-500">Date</dt><dd className="text-sm">{formatDate(quotation.quotationDate)}</dd></div>
              <div><dt className="text-sm text-gray-500">Valid Until</dt><dd className="text-sm">{formatDate(quotation.validUntil)}</dd></div>
            </dl>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Line Items</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Product</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Qty</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Unit Price</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {quotation.quotationLines.map((line) => (
                    <tr key={line.id} className="border-t">
                      <td className="px-4 py-2 text-sm">{line.productName}</td>
                      <td className="px-4 py-2 text-sm">{line.quantity}</td>
                      <td className="px-4 py-2 text-sm text-right">{formatCurrency(line.unitPrice)}</td>
                      <td className="px-4 py-2 text-sm text-right font-medium">{formatCurrency(line.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">Subtotal:</span><span className="font-medium">{formatCurrency(quotation.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Tax:</span><span className="font-medium">{formatCurrency(quotation.taxAmount)}</span></div>
              <div className="border-t pt-2 flex justify-between"><span className="font-semibold">Total:</span><span className="text-lg font-bold text-indigo-600">{formatCurrency(quotation.totalAmount)}</span></div>
            </div>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Actions</h3>
            <Link to={`/orders/create?quotationId=${id}`} className="block w-full px-4 py-2 text-center bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm">Convert to Order</Link>
          </div>
        </div>
      </div>

      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Update Status</h3>
            <select value={newStatus} onChange={(e) => setNewStatus(Number(e.target.value) as QuotationStatus)} className="w-full px-3 py-2 border rounded-lg mb-4">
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
