import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuotationMutations } from '../hooks';
import { useCustomers } from '../../customers/hooks';
import { useProducts } from '../../products/hooks';
import { CreateQuotationRequest } from '../types';
import { formatCurrency } from '../../../core/utils/formatters';

export const QuotationCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { createQuotation, loading } = useQuotationMutations();
  const { customers } = useCustomers();
  const { products } = useProducts();
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<CreateQuotationRequest>({
    customerId: 0,
    quotationDate: new Date().toISOString().split('T')[0],
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
    quotationLines: []
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'customerId' ? Number(value) : value
    }));
  };

  const addLine = () => {
    setFormData(prev => ({
      ...prev,
      quotationLines: [...prev.quotationLines, {
        productId: 0,
        description: '',
        quantity: 1,
        unitPrice: 0,
        widthCm: undefined,
        heightCm: undefined
      }]
    }));
  };

  const updateLine = (idx: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      quotationLines: prev.quotationLines.map((line, i) => {
        if (i === idx) {
          const updated = { ...line, [field]: value };
          if (field === 'productId') {
            const product = products.find(p => p.id === Number(value));
            if (product) updated.unitPrice = product.unitPrice + product.laborCostPerUnit;
          }
          return updated;
        }
        return line;
      })
    }));
  };

  const removeLine = (idx: number) => {
    setFormData(prev => ({
      ...prev,
      quotationLines: prev.quotationLines.filter((_, i) => i !== idx)
    }));
  };

  const total = formData.quotationLines.reduce((sum, line) => sum + (line.quantity * line.unitPrice), 0);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!formData.customerId) { setError('Select customer'); return; }
    if (formData.quotationLines.length === 0) { setError('Add at least one line'); return; }
    try {
      await createQuotation(formData);
      navigate('/quotations');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Quotation</h1>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4"><p className="text-red-800">{error}</p></div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Basic Info</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Customer *</label>
              <select name="customerId" value={formData.customerId} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg">
                <option value="0">Select customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Quotation Date *</label>
              <input type="date" name="quotationDate" value={formData.quotationDate} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Valid Until *</label>
              <input type="date" name="validUntil" value={formData.validUntil} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-2">Notes</label>
              <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} className="w-full px-3 py-2 border rounded-lg"></textarea>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Items</h2>
            <button type="button" onClick={addLine} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">+ Add Item</button>
          </div>
          {formData.quotationLines.map((line, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
              <div className="grid grid-cols-6 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium mb-1">Product</label>
                  <select value={line.productId} onChange={(e) => updateLine(idx, 'productId', Number(e.target.value))} className="w-full px-2 py-1 text-sm border rounded">
                    <option value="0">Select</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div><label className="block text-xs font-medium mb-1">Qty</label><input type="number" value={line.quantity} onChange={(e) => updateLine(idx, 'quantity', Number(e.target.value))} className="w-full px-2 py-1 text-sm border rounded" min="1" /></div>
                <div><label className="block text-xs font-medium mb-1">Price</label><input type="number" value={line.unitPrice} onChange={(e) => updateLine(idx, 'unitPrice', Number(e.target.value))} className="w-full px-2 py-1 text-sm border rounded" step="0.01" /></div>
                <div className="flex items-end"><button type="button" onClick={() => removeLine(idx)} className="w-full px-2 py-1 text-sm bg-red-100 text-red-700 rounded">Remove</button></div>
              </div>
              <div className="mt-2 text-sm font-medium">Total: {formatCurrency(line.quantity * line.unitPrice)}</div>
            </div>
          ))}
        </div>

        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
          <div className="flex justify-between items-center text-lg">
            <span className="font-semibold">Quotation Total:</span>
            <span className="text-2xl font-bold text-indigo-600">{formatCurrency(total)}</span>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="flex gap-3">
            <button type="button" onClick={() => navigate('/quotations')} className="px-6 py-2 border border-gray-300 rounded-lg">Cancel</button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50">{loading ? 'Creating...' : 'Create Quotation'}</button>
          </div>
        </div>
      </form>
    </div>
  );
};
