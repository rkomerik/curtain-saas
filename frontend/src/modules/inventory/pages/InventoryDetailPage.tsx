import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useInventoryItem, useInventoryMutations } from '../hooks';
import { formatCurrency } from '../../../core/utils/formatters';

export const InventoryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { item: inventoryItem, loading, error } = useInventoryItem(Number(id));
  const { deleteItem } = useInventoryMutations();

  const handleDelete = async () => {
    if (window.confirm('Delete this item?')) {
      try {
        await deleteItem(Number(id));
        navigate('/inventory');
      } catch (err) {
        alert('Failed to delete');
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

  if (error || !inventoryItem) {
    return <div className="bg-red-50 border border-red-200 rounded-lg p-4"><p className="text-red-800">Error: {error || 'Not found'}</p></div>;
  }

  const isLowStock = inventoryItem.minStockLevel && inventoryItem.quantity < inventoryItem.minStockLevel;

  return (
    <div>
      <nav className="flex mb-4"><ol className="inline-flex items-center space-x-1"><li><Link to="/inventory" className="text-indigo-600">Inventory</Link></li><li><span className="mx-2">/</span>{inventoryItem.productName}</li></ol></nav>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{inventoryItem.productName}</h1>
          <p className="mt-1 text-sm text-gray-500">SKU: {inventoryItem.sku}</p>
        </div>
        <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg">Delete</button>
      </div>

      {isLowStock && <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4"><p className="text-red-800 font-medium">⚠️ Low Stock Alert: quantity is below minimum level</p></div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Item Information</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div><dt className="text-sm text-gray-500">Quantity</dt><dd className="text-sm font-medium">{inventoryItem.quantity}</dd></div>
              <div><dt className="text-sm text-gray-500">Unit Price</dt><dd className="text-sm font-medium">{formatCurrency(inventoryItem.unitPrice)}</dd></div>
              <div><dt className="text-sm text-gray-500">Location</dt><dd className="text-sm font-medium">{inventoryItem.location || '-'}</dd></div>
              {inventoryItem.minStockLevel && <div><dt className="text-sm text-gray-500">Min Stock</dt><dd className="text-sm font-medium">{inventoryItem.minStockLevel}</dd></div>}
              <div className="col-span-2 border-t pt-4"><dt className="text-sm text-gray-500 mb-2">Total Value</dt><dd className="text-2xl font-bold text-indigo-600">{formatCurrency(inventoryItem.quantity * inventoryItem.unitPrice)}</dd></div>
            </dl>
          </div>

          {false && (
            <div className="bg-white shadow-md rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Transaction History</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50"><tr><th className="px-4 py-2 text-left">Date</th><th className="px-4 py-2 text-left">Type</th><th className="px-4 py-2 text-right">Qty</th><th className="px-4 py-2 text-right">Amount</th></tr></thead>
                  <tbody>{/*TODO: Add transactions*/}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className={`p-4 rounded-lg ${isLowStock ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
              <p className={`text-sm ${isLowStock ? 'text-red-600' : 'text-green-600'} font-medium`}>Stock Status</p>
              <p className="text-2xl font-bold mt-1">{inventoryItem.quantity}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
