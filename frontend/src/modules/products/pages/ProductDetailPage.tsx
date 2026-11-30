import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProduct, useProductMutations } from '../hooks';
import { ProductType } from '../types';
import { formatCurrency } from '../../../core/utils/formatters';

const productTypeLabels: Record<ProductType, string> = {
  [ProductType.Tulle]: 'Tulle',
  [ProductType.RollerBlind]: 'Roller Blind',
  [ProductType.ZebraBlind]: 'Zebra Blind',
  [ProductType.Curtain]: 'Curtain',
  [ProductType.PleatedBlind]: 'Pleated Blind',
  [ProductType.VenetianBlind]: 'Venetian Blind',
};

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { product, loading, error } = useProduct(Number(id));
  const { deleteProduct } = useProductMutations();

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(Number(id));
        navigate('/products');
      } catch (err) {
        alert('Failed to delete product');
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

  if (error || !product) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error || 'Product not found'}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex mb-4" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li>
            <Link to="/products" className="text-gray-700 hover:text-indigo-600">
              Products
            </Link>
          </li>
          <li>
            <span className="text-gray-400 mx-2">/</span>
            <span className="text-gray-500">{product.name}</span>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="mt-1 text-sm text-gray-500">SKU: {product.code}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/products/${id}/edit`}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Product Information</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Product Type</dt>
                <dd className="mt-1 text-sm text-gray-900">{productTypeLabels[product.type]}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Unit Price</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatCurrency(product.unitPrice)} / {product.unit}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Labor Cost</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatCurrency(product.laborCostPerUnit)} / {product.unit}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">Description</dt>
                <dd className="mt-1 text-sm text-gray-900">{product.description || 'No description'}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Link
                to={`/quotations/create?productId=${id}`}
                className="block w-full px-4 py-2 text-center bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Create Quotation
              </Link>
              <Link
                to={`/orders/create?productId=${id}`}
                className="block w-full px-4 py-2 text-center bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Create Order
              </Link>
            </div>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Pricing Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Base Price:</span>
                <span className="text-sm font-semibold">{formatCurrency(product.unitPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Labor:</span>
                <span className="text-sm font-semibold">{formatCurrency(product.laborCostPerUnit)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="text-sm font-medium text-gray-900">Total per {product.unit}:</span>
                <span className="text-sm font-bold text-indigo-600">
                  {formatCurrency(product.unitPrice + product.laborCostPerUnit)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
