import React from 'react';

export const ReportsPage: React.FC = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Reports & Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Sales Report</h2>
          <p className="text-gray-500">Sales analytics will be displayed here</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Production Report</h2>
          <p className="text-gray-500">Production analytics will be displayed here</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Financial Report</h2>
          <p className="text-gray-500">Financial analytics will be displayed here</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Customer Report</h2>
          <p className="text-gray-500">Customer analytics will be displayed here</p>
        </div>
      </div>
    </div>
  );
};
