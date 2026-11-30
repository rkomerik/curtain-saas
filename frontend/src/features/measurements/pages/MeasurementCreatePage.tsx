import React from 'react';
import { useNavigate } from 'react-router-dom';

export const MeasurementCreatePage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create New Measurement</h1>
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500">Measurement creation form will be here</p>
        <button
          onClick={() => navigate('/measurements')}
          className="mt-4 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Back to Measurements
        </button>
      </div>
    </div>
  );
};
