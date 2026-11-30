import React from 'react';
import { Link } from 'react-router-dom';
import { useInstallations } from '../hooks';
import { InstallationStatus } from '../types';
import { formatDate } from '../../../core/utils/formatters';

const statusLabels: Record<InstallationStatus, { label: string; color: string }> = {
  [InstallationStatus.Scheduled]: { label: 'Scheduled', color: 'bg-blue-100 text-blue-800' },
  [InstallationStatus.InProgress]: { label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
  [InstallationStatus.Completed]: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  [InstallationStatus.Cancelled]: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
  [InstallationStatus.Rescheduled]: { label: 'Rescheduled', color: 'bg-orange-100 text-orange-800' },
};

export const InstallationsListPage: React.FC = () => {
  const { installations, loading, error } = useInstallations();

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Installations</h1>
          <p className="mt-1 text-sm text-gray-500">Track installation jobs</p>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"><p className="text-red-800">{error}</p></div>}

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {installations.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No installations</h3>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Technician</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scheduled</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {installations.map(inst => (
                <tr key={inst.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">#{inst.orderId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{inst.customerName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{inst.technicianName || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(inst.scheduledDate)}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 py-1 text-xs rounded-full ${statusLabels[inst.status].color}`}>{statusLabels[inst.status].label}</span></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm"><Link to={`/installations/${inst.id}`} className="text-indigo-600 hover:text-indigo-700">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
