"use client"

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Plus, Edit2, Trash2, ExternalLink, Package, AlertCircle, CheckCircle, Tag } from 'lucide-react';

const DropshippingAdmin = () => {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewProduct, setPreviewProduct] = useState(null);
  const [editableProduct, setEditableProduct] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load products and categories from database on component mount
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products?includeCategories=true');
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.products);
        if (data.categories) {
          setCategories(data.categories);
        }
      } else {
        setError('Failed to load products from database');
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products');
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

  const handleScrapeProduct = async () => {
    if (!urlInput.trim()) {
      setError('Please enter an AliExpress URL');
      return;
    }

    if (!urlInput.includes('aliexpress')) {
      setError('Please enter a valid AliExpress URL');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: urlInput }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to scrape product');
      }

      if (data.success && data.product) {
        setPreviewProduct(data.product);
        setEditableProduct({
          ...data.product,
          image: data.product.image || '',
          description: data.product.description || '',
          // Add category fields
          categoryKey: '',
          subcategoryName: '',
          tags: [],
          brand: '',
          stock: 0
        });
        setSuccess('Product scraped successfully! You can edit the details and assign a category below.');
      } else {
        throw new Error('Invalid response from scraper');
      }

    } catch (err) {
      console.error('Scraping error:', err);
      setError(err.message || 'Failed to scrape product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async () => {
    if (!editableProduct.title.trim() || !editableProduct.price.trim()) {
      setError('Please fill in the product title and price');
      return;
    }

    if (!editableProduct.productId) {
      setError('Product ID is missing. Please re-scrape the product.');
      return;
    }

    // Map frontend fields to API expectations (camelCase)
    const productToSave = {
      title: editableProduct.title,
      price: editableProduct.price,
      originalPrice: editableProduct.originalPrice || null,
      image: editableProduct.image?.trim() || 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop',
      description: editableProduct.description?.trim() || 'Product description will be updated soon.',
      productId: editableProduct.productId, // Fixed: using camelCase
      url: editableProduct.url,
      
      // Category assignment
      categoryKey: editableProduct.categoryKey || null,
      subcategoryName: editableProduct.subcategoryName || null,
      
      // Additional fields for new schema
      tags: editableProduct.tags || [],
      brand: editableProduct.brand || null,
      stock: editableProduct.stock || 0,
      isFeatured: editableProduct.isFeatured || false,
      
      // Original fields
      seller: editableProduct.seller,
      shipping: editableProduct.shipping,
      rating: editableProduct.rating,
      reviews: editableProduct.reviews,
      scrapedAt: new Date().toISOString()
    };

    try {
      console.log('🔄 Saving product:', productToSave);
      
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productToSave),
      });

      console.log('🔄 Save response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('🔄 Save response error:', errorData);
        throw new Error(errorData.error || `HTTP ${response.status}: Unknown error`);
      }

      const data = await response.json();
      console.log('🔄 Save response data:', data);

      if (data.success) {
        setSuccess('Product saved to database successfully!');
        setPreviewProduct(null);
        setEditableProduct(null);
        setUrlInput('');
        fetchProducts(); // Refresh the products list
      } else {
        throw new Error(data.error || 'Failed to save product');
      }

    } catch (err) {
      console.error('Save error:', err);
      setError(`Failed to save product: ${err.message}`);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await fetch(`/api/products/${productId}`, {
          method: 'DELETE',
        });

        const data = await response.json();

        if (data.success) {
          setSuccess('Product deleted successfully');
          fetchProducts();
        } else {
          setError('Failed to delete product');
        }
      } catch (err) {
        console.error('Error deleting product:', err);
        setError('Failed to delete product');
      }
    }
  };

  const handleEditProduct = (productId) => {
    // Navigate to edit page
    router.push(`/admin/product/${productId}/edit`);
  };

  // Get subcategories for selected category
  const getSubcategories = (categoryKey) => {
    const category = categories.find(cat => cat.key === categoryKey);
    return category ? category.subcategories : [];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Package className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">DropShip Admin</h1>
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                Phase 2 - Live Scraping + Categories
              </span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="h-4 w-4" />
                <span>{products.length} Products</span>
              </div>
              <div className="flex items-center space-x-2">
                <Tag className="h-4 w-4" />
                <span>{categories.length} Categories</span>
              </div>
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

        {/* URL Input Section */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Import Product from AliExpress</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AliExpress Product URL
              </label>
              <div className="flex space-x-3">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://www.aliexpress.com/item/1234567890.html"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={handleScrapeProduct}
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Scraping...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>Import Product</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Preview/Edit Section */}
        {editableProduct && (
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Edit Product Details</h2>
              <div className="space-x-3">
                <button
                  onClick={() => {
                    setPreviewProduct(null);
                    setEditableProduct(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProduct}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Save Product
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
              {/* Product Image */}
              <div>
                <div className="relative">
                  {editableProduct.image?.trim() ? (
                    <img
                      src={editableProduct.image}
                      alt={editableProduct.title}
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
                  Product image preview • Updates in real-time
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
                    value={editableProduct.title}
                    onChange={(e) => setEditableProduct({...editableProduct, title: e.target.value})}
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
                      value={editableProduct.categoryKey || ''}
                      onChange={(e) => setEditableProduct({
                        ...editableProduct, 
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
                      value={editableProduct.subcategoryName || ''}
                      onChange={(e) => setEditableProduct({...editableProduct, subcategoryName: e.target.value})}
                      className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={!editableProduct.categoryKey}
                    >
                      <option value="">Select subcategory...</option>
                      {getSubcategories(editableProduct.categoryKey).map((subcategory) => (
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
                    value={editableProduct.image || ''}
                    onChange={(e) => setEditableProduct({...editableProduct, image: e.target.value})}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://example.com/product-image.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    💡 Paste the image URL here - preview updates instantly on the left
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Sale Price *
                    </label>
                    <input
                      type="text"
                      value={editableProduct.price}
                      onChange={(e) => setEditableProduct({...editableProduct, price: e.target.value})}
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
                      value={editableProduct.originalPrice || ''}
                      onChange={(e) => setEditableProduct({...editableProduct, originalPrice: e.target.value})}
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
                      value={editableProduct.stock || 0}
                      onChange={(e) => setEditableProduct({...editableProduct, stock: parseInt(e.target.value) || 0})}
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
                      value={editableProduct.brand || ''}
                      onChange={(e) => setEditableProduct({...editableProduct, brand: e.target.value})}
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
                        checked={editableProduct.isFeatured || false}
                        onChange={(e) => setEditableProduct({...editableProduct, isFeatured: e.target.checked})}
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
                    value={editableProduct.description || ''}
                    onChange={(e) => setEditableProduct({...editableProduct, description: e.target.value})}
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Enter a detailed product description to attract customers..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    💡 Write an engaging description to help customers understand the product benefits
                  </p>
                </div>
                
                {/* Product Info Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                  <div><strong className="text-gray-700">Rating:</strong> {editableProduct.rating || 'N/A'}</div>
                  <div><strong className="text-gray-700">Reviews:</strong> {editableProduct.reviews || '0'}</div>
                  <div><strong className="text-gray-700">Seller:</strong> {editableProduct.seller || 'N/A'}</div>
                  <div><strong className="text-gray-700">Shipping:</strong> {editableProduct.shipping || 'Free shipping'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products List */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Product Inventory</h2>
          </div>
          
          {products.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products yet</h3>
              <p className="text-gray-500">Start by importing a product from AliExpress above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stats
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img 
                            src={product.image} 
                            alt={product.title}
                            className="h-16 w-16 object-cover rounded-lg mr-4"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop';
                            }}
                          />
                          <div className="max-w-xs">
                            <div className="text-sm font-medium text-gray-900 line-clamp-2">
                              {product.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {product.id} • Stock: {product.stock || 0}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.categoryName ? (
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">
                              {product.categoryIcon} {product.categoryName}
                            </div>
                            {product.subcategory && (
                              <div className="text-gray-500">{product.subcategory}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">No category</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{product.price}</div>
                        {product.originalPrice && (
                          <div className="text-sm text-gray-500 line-through">{product.originalPrice}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>★ {product.rating || '4.0'} ({product.reviews || '0'} reviews)</div>
                        <div>{product.shipping || 'Free shipping'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                        <a
                          href={product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-900 inline-flex items-center gap-1"
                        >
                          <ExternalLink className="h-4 w-4" />
                          View Original
                        </a>
                        <button
                          onClick={() => handleEditProduct(product.id)}
                          className="text-indigo-600 hover:text-indigo-900 inline-flex items-center gap-1"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-600 hover:text-red-900 inline-flex items-center gap-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DropshippingAdmin;