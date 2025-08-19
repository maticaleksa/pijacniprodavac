// src/app/admin/product/[id]/edit/page.js
"use client"

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, AlertCircle, CheckCircle, Package, Trash2 } from 'lucide-react';

export default function ProductEditPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (params.id) {
      fetchProduct();
      fetchCategories();
    }
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/products/${params.id}`);
      const data = await response.json();
      
      if (data.success && data.product) {
        setProduct({
          ...data.product,
          categoryKey: data.product.category || '',
          subcategoryName: data.product.subcategory || '',
          tags: data.product.tags || [],
          stock: data.product.stock || 0,
          isFeatured: data.product.isFeatured || false
        });
      } else {
        setError('Product not found');
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      setError('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products?includeCategories=true&limit=1');
      const data = await response.json();
      
      if (data.success && data.categories) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const handleSave = async () => {
    if (!product.title.trim() || !product.price.trim()) {
      setError('Please fill in the product title and price');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/products/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: product.title,
          price: product.price,
          originalPrice: product.originalPrice || null,
          image: product.image?.trim() || null,
          description: product.description?.trim() || null,
          categoryKey: product.categoryKey || null,
          subcategoryName: product.subcategoryName || null,
          tags: product.tags || [],
          brand: product.brand || null,
          model: product.model || null,
          weight: product.weight || null,
          dimensions: product.dimensions || null,
          color: product.color || null,
          material: product.material || null,
          stock: product.stock || 0,
          isFeatured: product.isFeatured || false,
          seller: product.seller || null,
          shipping: product.shipping || null,
          rating: product.rating || null,
          reviews: product.reviews || null
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Product updated successfully!');
      } else {
        throw new Error(data.error || 'Failed to update product');
      }
    } catch (err) {
      console.error('Save error:', err);
      setError(`Failed to update product: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    setDeleting(true);
    setError('');

    try {
      const response = await fetch(`/api/products/${params.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Product deleted successfully!');
        setTimeout(() => {
          router.push('/admin');
        }, 2000);
      } else {
        throw new Error(data.error || 'Failed to delete product');
      }
    } catch (err) {
      console.error('Delete error:', err);
      setError(`Failed to delete product: ${err.message}`);
    } finally {
      setDeleting(false);
    }
  };

  // Get subcategories for selected category
  const getSubcategories = (categoryKey) => {
    const category = categories.find(cat => cat.key === categoryKey);
    return category ? category.subcategories : [];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading product...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/admin')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => router.push('/admin')}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Admin
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <Package className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">Edit Product</h1>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </>
                )}
              </button>
              
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Success/Error Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <div className="ml-3">
                <p className="text-sm text-green-700">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* Edit Form */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
            {/* Product Image */}
            <div>
              <div className="relative">
                {product.image?.trim() ? (
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-64 object-cover rounded-lg border border-gray-200"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop';
                    }}
                  />
                ) : (
                  <div className="w-full h-64 flex items-center justify-center bg-gray-100 rounded-lg border border-gray-200">
                    <div className="text-center text-gray-500">
                      <div className="text-4xl mb-3">🖼️</div>
                      <div className="text-sm font-medium">No image URL provided</div>
                      <div className="text-xs mt-1">Add URL in the form to see preview →</div>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Product ID: {product.id}
              </p>
            </div>
            
            {/* Product Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={product.title}
                  onChange={(e) => setProduct({...product, title: e.target.value})}
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter product title"
                />
              </div>

              {/* Category Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Category
                  </label>
                  <select
                    value={product.categoryKey || ''}
                    onChange={(e) => setProduct({
                      ...product, 
                      categoryKey: e.target.value,
                      subcategoryName: '' // Reset subcategory when category changes
                    })}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select category...</option>
                    {categories.map((category) => (
                      <option key={category.key} value={category.key}>
                        {category.icon} {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Subcategory
                  </label>
                  <select
                    value={product.subcategoryName || ''}
                    onChange={(e) => setProduct({...product, subcategoryName: e.target.value})}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={!product.categoryKey}
                  >
                    <option value="">Select subcategory...</option>
                    {getSubcategories(product.categoryKey).map((subcategory) => (
                      <option key={subcategory.name} value={subcategory.name}>
                        {subcategory.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Image URL
                </label>
                <input
                  type="url"
                  value={product.image || ''}
                  onChange={(e) => setProduct({...product, image: e.target.value})}
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/product-image.jpg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Sale Price *
                  </label>
                  <input
                    type="text"
                    value={product.price}
                    onChange={(e) => setProduct({...product, price: e.target.value})}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="€29.99"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Original Price
                  </label>
                  <input
                    type="text"
                    value={product.originalPrice || ''}
                    onChange={(e) => setProduct({...product, originalPrice: e.target.value})}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="€49.99"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={product.stock || 0}
                    onChange={(e) => setProduct({...product, stock: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={product.brand || ''}
                    onChange={(e) => setProduct({...product, brand: e.target.value})}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Brand name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Featured Product
                  </label>
                  <div className="flex items-center pt-2">
                    <input
                      type="checkbox"
                      checked={product.isFeatured || false}
                      onChange={(e) => setProduct({...product, isFeatured: e.target.checked})}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 text-sm text-gray-700">
                      Mark as featured product
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Product Description
                </label>
                <textarea
                  rows="4"
                  value={product.description || ''}
                  onChange={(e) => setProduct({...product, description: e.target.value})}
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="Enter a detailed product description..."
                />
              </div>
              
              {/* Additional Product Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                <div><strong className="text-gray-700">Created:</strong> {new Date(product.createdAt).toLocaleDateString()}</div>
                <div><strong className="text-gray-700">Rating:</strong> {product.rating || 'N/A'}</div>
                <div><strong className="text-gray-700">Reviews:</strong> {product.reviews || '0'}</div>
                <div><strong className="text-gray-700">Sales:</strong> {product.salesCount || 0}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}