import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useOrderMutations } from '../hooks';
import { useCustomers } from '../../customers/hooks';
import { useProducts } from '../../products/hooks';
import { CreateOrderRequest, CreateOrderLineRequest } from '../types';
import { formatCurrency } from '../../../core/utils/formatters';

export const OrderCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { createOrder, loading } = useOrderMutations();
  const { customers } = useCustomers();
  const { products } = useProducts();
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<CreateOrderRequest>({
    customerId: 0,
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    notes: '',
    orderLines: []
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'customerId' ? Number(value) : value
    }));
  };

  const addOrderLine = () => {
    setFormData(prev => ({
      ...prev,
      orderLines: [...prev.orderLines, {
        productId: 0,
        quantity: 1,
        unitPrice: 0,
        widthCm: undefined,
        heightCm: undefined
      }]
    }));
  };

  const removeOrderLine = (index: number) => {
    setFormData(prev => ({
      ...prev,
      orderLines: prev.orderLines.filter((_, i) => i !== index)
    }));
  };

  const updateOrderLine = (index: number, field: keyof CreateOrderLineRequest, value: any) => {
    setFormData(prev => ({
      ...prev,
      orderLines: prev.orderLines.map((line, i) => {
        if (i === index) {
          const updatedLine = { ...line, [field]: value };
          
          // Auto-fill unit price when product is selected
          if (field === 'productId') {
            const product = products.find(p => p.id === Number(value));
            if (product) {
              updatedLine.unitPrice = product.unitPrice + product.laborCostPerUnit;
            }
          }
          
          return updatedLine;
        }
        return line;
      })
    }));
  };

  const calculateLineTotal = (line: CreateOrderLineRequest): number => {
    return line.quantity * line.unitPrice;
  };

  const calculateTotal = (): number => {
    return formData.orderLines.reduce((sum, line) => sum + calculateLineTotal(line), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.customerId || formData.customerId === 0) {
      setError('Please select a customer');
      return;
    }

    if (formData.orderLines.length === 0) {
      setError('Please add at least one order line');
      return;
    }

    // Validate all lines have products selected
    const invalidLines = formData.orderLines.filter(line => !line.productId || line.productId === 0);
    if (invalidLines.length > 0) {
      setError('Please select a product for all order lines');
      return;
    }

    try {
      await createOrder(formData);
      navigate('/orders');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create order');
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex mb-4" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li>
            <Link to="/orders" className="text-gray-700 hover:text-indigo-600">
              Orders
            </Link>
          </li>
          <li>
            <span className="text-gray-400 mx-2">/</span>
            <span className="text-gray-500">Create New</span>
          </li>
        </ol>
      </nav>

      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create New Order</h1>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Order Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="customerId" className="block text-sm font-medium text-gray-700 mb-2">
                Customer *
              </label>
              <select
                id="customerId"
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value="0">Select a customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="orderDate" className="block text-sm font-medium text-gray-700 mb-2">
                Order Date *
              </label>
              <input
                type="date"
                id="orderDate"
                name="orderDate"
                value={formData.orderDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label htmlFor="expectedDeliveryDate" className="block text-sm font-medium text-gray-700 mb-2">
                Expected Delivery Date
              </label>
              <input
                type="date"
                id="expectedDeliveryDate"
                name="expectedDeliveryDate"
                value={formData.expectedDeliveryDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Order Lines */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Order Items</h2>
            <button
              type="button"
              onClick={addOrderLine}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              + Add Item
            </button>
          </div>

          {formData.orderLines.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No items added yet. Click "Add Item" to start.
            </div>
          ) : (
            <div className="space-y-4">
              {formData.orderLines.map((line, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Product *
                      </label>
                      <select
                        value={line.productId}
                        onChange={(e) => updateOrderLine(index, 'productId', Number(e.target.value))}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      >
                        <option value="0">Select product</option>
                        {products.map(product => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Quantity *
                      </label>
                      <input
                        type="number"
                        value={line.quantity}
                        onChange={(e) => updateOrderLine(index, 'quantity', Number(e.target.value))}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        min="1"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Unit Price (₺) *
                      </label>
                      <input
                        type="number"
                        value={line.unitPrice}
                        onChange={(e) => updateOrderLine(index, 'unitPrice', Number(e.target.value))}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Width (cm)
                      </label>
                      <input
                        type="number"
                        value={line.widthCm || ''}
                        onChange={(e) => updateOrderLine(index, 'widthCm', e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        min="0"
                        step="0.1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Height (cm)
                      </label>
                      <input
                        type="number"
                        value={line.heightCm || ''}
                        onChange={(e) => updateOrderLine(index, 'heightCm', e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        min="0"
                        step="0.1"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <div className="text-sm font-medium text-gray-700">
                      Line Total: {formatCurrency(calculateLineTotal(line))}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeOrderLine(index)}
                      className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Total */}
          {formData.orderLines.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Order Total:</span>
                <span className="text-2xl font-bold text-indigo-600">{formatCurrency(calculateTotal())}</span>
              </div>
            </div>
          )}
        </div>

        {/* Submit Buttons */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
