import React from 'react';
import { Link } from 'react-router-dom';
import { usePayments } from '../hooks';
import { formatDate, formatCurrency } from '../../../core/utils/formatters';

export const PaymentsListPage: React.FC = () => {
  const { payments, loading, error } = usePayments();

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payments</h1>
          <p className="mt-1 text-sm text-gray-500">Payment history and records</p>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"><p className="text-red-800">{error}</p></div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white shadow-md rounded-lg p-6">
          <p className="text-sm text-gray-600 mb-1">Total Payments</p>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(payments.reduce((sum, p) => sum + p.amount, 0))}</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6">
          <p className="text-sm text-gray-600 mb-1">Number of Payments</p>
          <p className="text-3xl font-bold text-gray-900">{payments.length}</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6">
          <p className="text-sm text-gray-600 mb-1">Average Payment</p>
          <p className="text-3xl font-bold text-gray-900">{payments.length > 0 ? formatCurrency(payments.reduce((sum, p) => sum + p.amount, 0) / payments.length) : formatCurrency(0)}</p>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {payments.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No payments</h3>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payments.map(payment => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(payment.paymentDate)}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900\"><Link to={`/finance/invoices/${payment.invoiceId}`} className="text-indigo-600 hover:text-indigo-700\">INV-{payment.invoiceId}</Link></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600\">Customer</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600\">{payment.paymentMethod}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600\">{payment.referenceNumber || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-green-600\">{formatCurrency(payment.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
