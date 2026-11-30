import React from 'react';
import { Link } from 'react-router-dom';
import { useInventoryItems } from '../hooks';
import { formatCurrency } from '../../../core/utils/formatters';

export const InventoryListPage: React.FC = () => {
  const { items: inventoryItems, loading, error } = useInventoryItems();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your inventory items</p>
        </div>
        <Link to="/inventory/new" className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Item
        </Link>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"><p className="text-red-800">{error}</p></div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {inventoryItems.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-lg">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m0 0L4 7m8 4v10l8-4v-10L12 11m0 0L4 7" /></svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No items</h3>
            <div className="mt-6"><Link to="/inventory/new" className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg"><svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>New Item</Link></div>
          </div>
        ) : (
          inventoryItems.map(item => {
            const isLowStock = item.minStockLevel && item.quantity < item.minStockLevel;
            return (
            <Link key={item.id} to={`/inventory/${item.id}`}>
              <div className={`bg-white shadow-md rounded-lg p-6 cursor-pointer hover:shadow-lg transition-shadow ${isLowStock ? 'border-l-4 border-red-500' : ''}`}>
                {isLowStock && <div className="mb-2 text-xs font-semibold bg-red-100 text-red-800 px-2 py-1 rounded w-fit">Low Stock</div>}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.productName}</h3>
                <p className="text-xs text-gray-600 mb-3">SKU: {item.sku}</p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Quantity</span>
                    <span className="text-sm font-semibold text-gray-900">{item.quantity}</span>
                  </div>
                  {item.minStockLevel && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Min Level</span>
                      <span className="text-sm font-semibold text-gray-900">{item.minStockLevel}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Unit Price</span>
                    <span className="text-sm font-semibold text-gray-900">{formatCurrency(item.unitPrice)}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between">
                    <span className="text-sm font-medium text-gray-900">Total Value</span>
                    <span className="text-sm font-bold text-indigo-600">{formatCurrency(item.quantity * item.unitPrice)}</span>
                  </div>
                </div>
              </div>
            </Link>
            );
          })
        )}
      </div>
    </div>
  );
};
