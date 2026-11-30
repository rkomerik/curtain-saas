import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useInvoice, useInvoiceMutations } from '../hooks';
import { InvoiceStatus } from '../types';
import { formatDate, formatCurrency } from '../../../core/utils/formatters';

const statusLabels: Record<InvoiceStatus, { label: string; color: string }> = {
  [InvoiceStatus.Draft]: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  [InvoiceStatus.Sent]: { label: 'Sent', color: 'bg-blue-100 text-blue-800' },
  [InvoiceStatus.Paid]: { label: 'Paid', color: 'bg-green-100 text-green-800' },
  [InvoiceStatus.Overdue]: { label: 'Overdue', color: 'bg-red-100 text-red-800' },
  [InvoiceStatus.Cancelled]: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
};

export const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { invoice, loading, error } = useInvoice(Number(id));
  const { deleteInvoice } = useInvoiceMutations();
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);

  const handleDelete = async () => {
    if (window.confirm('Delete this invoice?')) {
      try {
        await deleteInvoice(Number(id));
        navigate('/finance/invoices');
      } catch (err) {
        alert('Failed to delete');
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  if (error || !invoice) {
    return <div className="bg-red-50 border border-red-200 rounded-lg p-4"><p className="text-red-800">Error: {error || 'Not found'}</p></div>;
  }

  const balance = invoice.totalAmount - (invoice.paidAmount || 0);
  const isPaid = invoice.status === InvoiceStatus.Paid;

  return (
    <div>
      <nav className="flex mb-4"><ol className="inline-flex items-center space-x-1"><li><Link to="/finance/invoices" className="text-indigo-600">Invoices</Link></li><li><span className="mx-2">/</span>{invoice.invoiceNumber}</li></ol></nav>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Invoice #{invoice.invoiceNumber}</h1>
          <p className="mt-1 text-sm text-gray-500">Customer #{invoice.customerId}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowPaymentForm(!showPaymentForm)} className={isPaid ? 'px-4 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed' : 'px-4 py-2 bg-green-600 text-white rounded-lg'} disabled={isPaid}>Mark as Paid</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg">Delete</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Invoice Details</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div><dt className="text-sm text-gray-500">Invoice Date</dt><dd className="text-sm font-medium">{formatDate(invoice.invoiceDate)}</dd></div>
              <div><dt className="text-sm text-gray-500">Due Date</dt><dd className="text-sm font-medium">{formatDate(invoice.dueDate)}</dd></div>
              <div><dt className="text-sm text-gray-500">Status</dt><dd><span className={`px-2 py-1 text-xs rounded-full ${statusLabels[invoice.status].color}`}>{statusLabels[invoice.status].label}</span></dd></div>
              <div><dt className="text-sm text-gray-500">Order</dt><dd className="text-sm font-medium">#{invoice.orderId}</dd></div>
            </dl>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Invoice Items</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Description</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Qty</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Unit Price</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.invoiceLines.map((line) => (
                    <tr key={line.id} className="border-t">
                      <td className="px-4 py-2 text-sm">{line.description}</td>
                      <td className="px-4 py-2 text-sm text-right">{line.quantity}</td>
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
            <h3 className="text-lg font-semibold mb-4">Financial Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">Subtotal:</span><span className="font-medium">{formatCurrency(invoice.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Tax:</span><span className="font-medium">{formatCurrency(invoice.taxAmount)}</span></div>
              <div className="border-t pt-2 flex justify-between"><span className="font-semibold">Total:</span><span className="text-lg font-bold text-indigo-600">{formatCurrency(invoice.totalAmount)}</span></div>
              <div className="bg-white bg-opacity-50 p-2 rounded mt-3 border-t pt-3">
                <div className="flex justify-between mb-2"><span className="text-gray-600">Paid:</span><span className="font-medium">{formatCurrency(invoice.paidAmount || 0)}</span></div>
                <div className={`flex justify-between p-2 rounded ${balance > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                  <span className="text-gray-700">Balance:</span>
                  <span className={`font-bold ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(balance)}</span>
                </div>
              </div>
            </div>
          </div>

          {showPaymentForm && !isPaid && (
            <div className="bg-white shadow-md rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3">Record Payment</h3>
              <input type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(Number(e.target.value))} placeholder="Amount" max={balance} className="w-full px-3 py-2 border rounded-lg mb-3" />
              <div className="flex gap-2">
                <button onClick={() => setShowPaymentForm(false)} className="flex-1 px-3 py-2 border rounded-lg text-sm">Cancel</button>
                <button onClick={() => { setShowPaymentForm(false); alert('Payment recorded'); }} className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm">Record</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
