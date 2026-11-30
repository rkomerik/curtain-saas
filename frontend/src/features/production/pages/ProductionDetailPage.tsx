import React from 'react';
import { useParams } from 'react-router-dom';

export const ProductionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Production Job #{id}</h1>
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500">Production job details will be displayed here</p>
      </div>
    </div>
  );
};
