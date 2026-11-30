import React from 'react';
import { Link } from 'react-router-dom';

export const MeasurementsListPage: React.FC = () => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Measurements</h1>
        <Link
          to="/measurements/new"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Add Measurement
        </Link>
      </div>
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500">Measurements list will be displayed here</p>
      </div>
    </div>
  );
};
