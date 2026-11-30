import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useMeasurement, useMeasurementMutations } from '../hooks';
import { formatDate } from '../../../core/utils/formatters';

export const MeasurementDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { measurement, loading, error } = useMeasurement(Number(id));
  const { deleteMeasurement } = useMeasurementMutations();

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this measurement?')) {
      try {
        await deleteMeasurement(Number(id));
        navigate('/measurements');
      } catch (err) {
        alert('Failed to delete measurement');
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

  if (error || !measurement) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error || 'Measurement not found'}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex mb-4" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li>
            <Link to="/measurements" className="text-gray-700 hover:text-indigo-600">
              Measurements
            </Link>
          </li>
          <li>
            <span className="text-gray-400 mx-2">/</span>
            <span className="text-gray-500">Measurement #{id}</span>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Measurement Details</h1>
          <p className="mt-1 text-sm text-gray-500">Measured on {formatDate(measurement.measurementDate)}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/quotations/create?measurementId=${id}`}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Create Quotation
          </Link>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Measurement Information</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Customer ID</dt>
              <dd className="mt-1 text-sm text-gray-900">
                <Link to={`/customers/${measurement.customerId}`} className="text-indigo-600 hover:text-indigo-800">
                  #{measurement.customerId}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Measurement Date</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatDate(measurement.measurementDate)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-gray-500">Address</dt>
              <dd className="mt-1 text-sm text-gray-900">{measurement.address}</dd>
            </div>
            {measurement.notes && (
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">Notes</dt>
                <dd className="mt-1 text-sm text-gray-900">{measurement.notes}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Rooms and Windows */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Rooms & Windows ({measurement.rooms.length} rooms)</h2>
          
          {measurement.rooms.map((room, roomIndex) => (
            <div key={room.id} className="bg-white shadow-md rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm mr-3">
                  Room {roomIndex + 1}
                </span>
                {room.roomName}
              </h3>
              
              <div className="space-y-3">
                {room.windows.map((window, windowIndex) => (
                  <div key={window.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">
                        {windowIndex + 1}. {window.windowName}
                      </h4>
                      <span className="text-xs text-gray-500">
                        {(window.widthCm * window.heightCm / 10000).toFixed(2)} m²
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Width:</span>
                        <span className="ml-2 font-medium">{window.widthCm} cm</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Height:</span>
                        <span className="ml-2 font-medium">{window.heightCm} cm</span>
                      </div>
                    </div>
                    {window.notes && (
                      <div className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {window.notes}
                      </div>
                    )}
                  </div>
                ))}
                
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-sm font-medium text-gray-700">
                    Total windows in this room: {room.windows.length}
                  </p>
                  <p className="text-sm text-gray-600">
                    Total area: {room.windows.reduce((sum, w) => sum + (w.widthCm * w.heightCm / 10000), 0).toFixed(2)} m²
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Measurement Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-bold text-indigo-600">
                {measurement.rooms.length}
              </div>
              <div className="text-sm text-gray-600">Total Rooms</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-indigo-600">
                {measurement.rooms.reduce((sum, r) => sum + r.windows.length, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Windows</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-indigo-600">
                {measurement.rooms.reduce((sum, r) => 
                  sum + r.windows.reduce((wSum, w) => wSum + (w.widthCm * w.heightCm / 10000), 0), 0
                ).toFixed(2)} m²
              </div>
              <div className="text-sm text-gray-600">Total Area</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
