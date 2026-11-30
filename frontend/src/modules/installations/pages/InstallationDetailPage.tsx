import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useInstallation, useInstallationMutations } from '../hooks';
import { InstallationStatus } from '../types';
import { formatDate } from '../../../core/utils/formatters';

const statusLabels: Record<InstallationStatus, { label: string; color: string }> = {
  [InstallationStatus.Scheduled]: { label: 'Scheduled', color: 'bg-blue-100 text-blue-800' },
  [InstallationStatus.InProgress]: { label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
  [InstallationStatus.Completed]: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  [InstallationStatus.Cancelled]: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
  [InstallationStatus.Rescheduled]: { label: 'Rescheduled', color: 'bg-orange-100 text-orange-800' },
};

export const InstallationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { installation, loading, error } = useInstallation(Number(id));
  const { deleteInstallation } = useInstallationMutations();
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<InstallationStatus>(InstallationStatus.Scheduled);

  const handleDelete = async () => {
    if (window.confirm('Delete this installation?')) {
      try {
        await deleteInstallation(Number(id));
        navigate('/installations');
      } catch (err) {
        alert('Failed to delete');
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  if (error || !installation) {
    return <div className="bg-red-50 border border-red-200 rounded-lg p-4"><p className="text-red-800">Error: {error || 'Not found'}</p></div>;
  }

  const isCompleted = installation.status === InstallationStatus.Completed;

  return (
    <div>
      <nav className="flex mb-4"><ol className="inline-flex items-center space-x-1"><li><Link to="/installations" className="text-indigo-600">Installations</Link></li><li><span className="mx-2">/</span>Order #{installation.orderId}</li></ol></nav>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Installation #{installation.orderId}</h1>
          <p className="mt-1 text-sm text-gray-500">{installation.customerName}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setNewStatus(installation.status); setShowStatusModal(true); }} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Update Status</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg">Delete</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Installation Details</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div><dt className="text-sm text-gray-500">Status</dt><dd><span className={`px-2 py-1 text-xs rounded-full ${statusLabels[installation.status].color}`}>{statusLabels[installation.status].label}</span></dd></div>
              <div><dt className="text-sm text-gray-500">Technician</dt><dd className="text-sm font-medium">{installation.technicianName || '-'}</dd></div>
              <div><dt className="text-sm text-gray-500">Scheduled Date</dt><dd className="text-sm">{formatDate(installation.scheduledDate)}</dd></div>
              {installation.completedDate && <div><dt className="text-sm text-gray-500">Completed Date</dt><dd className="text-sm">{formatDate(installation.completedDate)}</dd></div>}
              <div className="col-span-2 border-t pt-4"><dt className="text-sm text-gray-500 mb-2">Address</dt><dd className="text-sm font-medium">{installation.address}</dd></div>
            </dl>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Timeline</h2>
            <div className="space-y-4">
              <div className="flex">
                <div className="flex flex-col items-center mr-4">
                  <div className={`h-3 w-3 rounded-full border-2 ${installation.status !== InstallationStatus.Scheduled ? 'border-green-500 bg-green-500' : 'border-gray-300 bg-white'}`}></div>
                </div>
                <div className="pb-4">
                  <p className="font-medium text-gray-900">Scheduled</p>
                  <p className="text-sm text-gray-600">{formatDate(installation.scheduledDate)}</p>
                </div>
              </div>
              <div className="flex">
                <div className="flex flex-col items-center mr-4">
                  <div className={`h-3 w-3 rounded-full border-2 ${installation.status !== InstallationStatus.InProgress && installation.status !== InstallationStatus.Scheduled ? 'border-green-500 bg-green-500' : 'border-gray-300 bg-white'}`}></div>
                </div>
                <div className="pb-4">
                  <p className="font-medium text-gray-900">In Progress</p>
                  {!isCompleted && <p className="text-sm text-gray-600">Pending</p>}
                </div>
              </div>
              <div className="flex">
                <div className="flex flex-col items-center mr-4">
                  <div className={`h-3 w-3 rounded-full border-2 ${isCompleted ? 'border-green-500 bg-green-500' : 'border-gray-300 bg-white'}`}></div>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Completed</p>
                  {installation.completedDate && <p className="text-sm text-gray-600">{formatDate(installation.completedDate)}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-lg p-6 h-fit">
          <h3 className="text-lg font-semibold mb-4">Quick Info</h3>
          <div className="space-y-3 text-sm">
            <div><span className="text-gray-600">Order:</span> <span className="font-medium">#{installation.orderId}</span></div>
            <div><span className="text-gray-600">Customer:</span> <span className="font-medium">{installation.customerName}</span></div>
            <div><span className="text-gray-600">Location:</span> <span className="font-medium">{installation.address}</span></div>
          </div>
        </div>
      </div>

      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Update Status</h3>
            <select value={newStatus} onChange={(e) => setNewStatus(Number(e.target.value) as InstallationStatus)} className="w-full px-3 py-2 border rounded-lg mb-4">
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
