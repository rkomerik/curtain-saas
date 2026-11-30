import React from 'react';
import { useParams } from 'react-router-dom';

export const MeasurementDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Measurement Detail #{id}</h1>
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500">Measurement details will be displayed here</p>
      </div>
    </div>
  );
};
