import React from 'react';
import { Link } from 'react-router-dom';

export const QuotationsListPage: React.FC = () => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Quotations</h1>
        <Link to="/quotations/new" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
          Create Quotation
        </Link>
      </div>
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500">Quotations list will be displayed here</p>
      </div>
    </div>
  );
};
