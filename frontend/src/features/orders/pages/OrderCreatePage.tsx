import React from 'react';
import { useNavigate } from 'react-router-dom';

export const OrderCreatePage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Order</h1>
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500">Order creation form will be here</p>
        <button onClick={() => navigate('/orders')} className="mt-4 px-4 py-2 border border-gray-300 rounded-md">
          Back
        </button>
      </div>
    </div>
  );
};
