import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMeasurementMutations } from '../hooks';
import { useCustomers } from '../../customers/hooks';
import { CreateMeasurementRequest, CreateMeasurementRoomRequest, CreateMeasurementWindowRequest } from '../types';

export const MeasurementCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { createMeasurement, loading } = useMeasurementMutations();
  const { customers } = useCustomers();
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<CreateMeasurementRequest>({
    customerId: 0,
    measurementDate: new Date().toISOString().split('T')[0],
    address: '',
    notes: '',
    rooms: [{
      roomName: 'Living Room',
      windows: [{ windowName: 'Window 1', widthCm: 0, heightCm: 0, notes: '' }]
    }]
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'customerId' ? Number(value) : value
    }));
  };

  const addRoom = () => {
    setFormData(prev => ({
      ...prev,
      rooms: [...prev.rooms, {
        roomName: `Room ${prev.rooms.length + 1}`,
        windows: [{ windowName: 'Window 1', widthCm: 0, heightCm: 0, notes: '' }]
      }]
    }));
  };

  const removeRoom = (roomIndex: number) => {
    setFormData(prev => ({
      ...prev,
      rooms: prev.rooms.filter((_, i) => i !== roomIndex)
    }));
  };

  const updateRoom = (roomIndex: number, field: keyof CreateMeasurementRoomRequest, value: any) => {
    setFormData(prev => ({
      ...prev,
      rooms: prev.rooms.map((room, i) => i === roomIndex ? { ...room, [field]: value } : room)
    }));
  };

  const addWindow = (roomIndex: number) => {
    setFormData(prev => ({
      ...prev,
      rooms: prev.rooms.map((room, i) => {
        if (i === roomIndex) {
          return {
            ...room,
            windows: [...room.windows, {
              windowName: `Window ${room.windows.length + 1}`,
              widthCm: 0,
              heightCm: 0,
              notes: ''
            }]
          };
        }
        return room;
      })
    }));
  };

  const removeWindow = (roomIndex: number, windowIndex: number) => {
    setFormData(prev => ({
      ...prev,
      rooms: prev.rooms.map((room, i) => {
        if (i === roomIndex) {
          return {
            ...room,
            windows: room.windows.filter((_, wi) => wi !== windowIndex)
          };
        }
        return room;
      })
    }));
  };

  const updateWindow = (roomIndex: number, windowIndex: number, field: keyof CreateMeasurementWindowRequest, value: any) => {
    setFormData(prev => ({
      ...prev,
      rooms: prev.rooms.map((room, i) => {
        if (i === roomIndex) {
          return {
            ...room,
            windows: room.windows.map((window, wi) => {
              if (wi === windowIndex) {
                return { ...window, [field]: field === 'widthCm' || field === 'heightCm' ? Number(value) : value };
              }
              return window;
            })
          };
        }
        return room;
      })
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.customerId || formData.customerId === 0) {
      setError('Please select a customer');
      return;
    }

    if (formData.rooms.length === 0) {
      setError('Please add at least one room');
      return;
    }

    try {
      await createMeasurement(formData);
      navigate('/measurements');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create measurement');
    }
  };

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
            <span className="text-gray-500">Create New</span>
          </li>
        </ol>
      </nav>

      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create New Measurement</h1>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="customerId" className="block text-sm font-medium text-gray-700 mb-2">
                Customer *
              </label>
              <select
                id="customerId"
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value="0">Select a customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="measurementDate" className="block text-sm font-medium text-gray-700 mb-2">
                Measurement Date *
              </label>
              <input
                type="date"
                id="measurementDate"
                name="measurementDate"
                value={formData.measurementDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                Address *
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Rooms and Windows */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Rooms & Windows</h2>
            <button
              type="button"
              onClick={addRoom}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              + Add Room
            </button>
          </div>

          {formData.rooms.map((room, roomIndex) => (
            <div key={roomIndex} className="bg-white shadow-md rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room Name
                  </label>
                  <input
                    type="text"
                    value={room.roomName}
                    onChange={(e) => updateRoom(roomIndex, 'roomName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeRoom(roomIndex)}
                  className="ml-4 mt-7 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  disabled={formData.rooms.length === 1}
                >
                  Remove Room
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium text-gray-700">Windows</h4>
                  <button
                    type="button"
                    onClick={() => addWindow(roomIndex)}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  >
                    + Add Window
                  </button>
                </div>

                {room.windows.map((window, windowIndex) => (
                  <div key={windowIndex} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Window Name
                        </label>
                        <input
                          type="text"
                          value={window.windowName}
                          onChange={(e) => updateWindow(roomIndex, windowIndex, 'windowName', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Width (cm)
                        </label>
                        <input
                          type="number"
                          value={window.widthCm}
                          onChange={(e) => updateWindow(roomIndex, windowIndex, 'widthCm', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          min="0"
                          step="0.1"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Height (cm)
                        </label>
                        <input
                          type="number"
                          value={window.heightCm}
                          onChange={(e) => updateWindow(roomIndex, windowIndex, 'heightCm', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          min="0"
                          step="0.1"
                          required
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => removeWindow(roomIndex, windowIndex)}
                          className="w-full px-2 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                          disabled={room.windows.length === 1}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="mt-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Notes
                      </label>
                      <input
                        type="text"
                        value={window.notes}
                        onChange={(e) => updateWindow(roomIndex, windowIndex, 'notes', e.target.value)}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        placeholder="Optional notes"
                      />
                    </div>
                    <div className="mt-2 text-xs text-gray-600">
                      Area: {(window.widthCm * window.heightCm / 10000).toFixed(2)} m²
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Buttons */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/measurements')}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Measurement'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
