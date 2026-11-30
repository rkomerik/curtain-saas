import React from 'react';
import { Link } from 'react-router-dom';
import { useInvoices } from '../hooks';
import { InvoiceStatus } from '../types';
import { formatDate, formatCurrency } from '../../../core/utils/formatters';

const statusLabels: Record<InvoiceStatus, { label: string; color: string }> = {
  [InvoiceStatus.Draft]: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  [InvoiceStatus.Sent]: { label: 'Sent', color: 'bg-blue-100 text-blue-800' },
  [InvoiceStatus.Paid]: { label: 'Paid', color: 'bg-green-100 text-green-800' },
  [InvoiceStatus.Overdue]: { label: 'Overdue', color: 'bg-red-100 text-red-800' },
  [InvoiceStatus.Cancelled]: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
};

export const InvoicesListPage: React.FC = () => {
  const { invoices, loading, error } = useInvoices();

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your invoices</p>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"><p className="text-red-800">{error}</p></div>}

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {invoices.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No invoices</h3>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Paid</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoices.map(invoice => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{invoice.invoiceNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">Customer #{invoice.customerId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(invoice.invoiceDate)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(invoice.dueDate)}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 py-1 text-xs rounded-full ${statusLabels[invoice.status].color}`}>{statusLabels[invoice.status].label}</span></td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold">{formatCurrency(invoice.totalAmount)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold">{formatCurrency(invoice.paidAmount || 0)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm"><Link to={`/finance/invoices/${invoice.id}`} className="text-indigo-600 hover:text-indigo-700">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
