import React from 'react';
import { useNavigate } from 'react-router-dom';

export const QuotationCreatePage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Quotation</h1>
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500">Quotation form will be here</p>
        <button onClick={() => navigate('/quotations')} className="mt-4 px-4 py-2 border border-gray-300 rounded-md">
          Back
        </button>
      </div>
    </div>
  );
};
