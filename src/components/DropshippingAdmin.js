"use client"

import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Edit2, Trash2, ExternalLink, Package, AlertCircle, CheckCircle } from 'lucide-react';

const DropshippingAdmin = () => {
  const [products, setProducts] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewProduct, setPreviewProduct] = useState(null);
  const [editableProduct, setEditableProduct] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load products from database on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.products);
      } else {
        setError('Failed to load products from database');
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products');
    }
  };

  // Remove the localStorage effect since we're using database now
  // useEffect(() => {
  //   localStorage.setItem('dropship_products', JSON.stringify(products));
  // }, [products]);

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
        // Create editable version with the scraped data
        setEditableProduct({
          title: data.product.title,
          price: data.product.price,
          originalPrice: data.product.originalPrice || '',
          // Keep all other fields from the scraped product
          ...data.product
        });
        setSuccess('Product scraped successfully! You can edit the details below.');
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

  const handleAddToStore = async () => {
    if (editableProduct) {
      try {
        // Save the edited product to database
        const response = await fetch('/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: editableProduct.title,
            price: editableProduct.price,
            original_price: editableProduct.originalPrice || null,
            image: editableProduct.image,
            description: editableProduct.description,
            product_id: editableProduct.productId,
            seller: editableProduct.seller,
            shipping: editableProduct.shipping,
            rating: editableProduct.rating,
            reviews: editableProduct.reviews,
            url: editableProduct.url
          }),
        });

        const data = await response.json();

        if (data.success) {
          // Refresh products list
          await fetchProducts();
          setPreviewProduct(null);
          setEditableProduct(null);
          setUrlInput('');
          setSuccess('Product saved to store with your edits!');
        } else {
          setError('Failed to save product: ' + data.error);
        }
      } catch (err) {
        console.error('Error saving product:', err);
        setError('Failed to save product');
      }
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await fetch(`/api/products?id=${productId}`, {
          method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
          // Refresh products list
          await fetchProducts();
          setSuccess('Product deleted successfully!');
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
    // For now, just show alert - edit functionality can be added later
    setError('Edit functionality coming soon in Phase 3!');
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
                Phase 2 - Live Scraping
              </span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <ShoppingCart className="h-4 w-4" />
              <span>{products.length} Products</span>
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
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Scraping...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>Scrape Product</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Paste any AliExpress product URL to automatically extract product information
              </p>
            </div>
          </div>
        </div>

        {/* Product Preview & Edit */}
        {previewProduct && editableProduct && (
          <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb', padding: '24px', marginBottom: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', margin: 0 }}>Edit Product Details</h3>
              <button
                onClick={handleAddToStore}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#059669',
                  color: 'white',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#047857'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#059669'}
              >
                💾 Save to Store
              </button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 768 ? '300px 1fr' : '1fr', gap: '24px' }}>
              <div>
                <img
                  src={editableProduct.image}
                  alt={editableProduct.title}
                  style={{
                    width: '100%',
                    height: '250px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb'
                  }}
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop';
                  }}
                />
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                    Product Title *
                  </label>
                  <input
                    type="text"
                    value={editableProduct.title}
                    onChange={(e) => setEditableProduct({...editableProduct, title: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '2px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                    placeholder="Enter product title"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                      Sale Price *
                    </label>
                    <input
                      type="text"
                      value={editableProduct.price}
                      onChange={(e) => setEditableProduct({...editableProduct, price: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '2px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                      placeholder="€29.99"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                      Original Price (optional)
                    </label>
                    <input
                      type="text"
                      value={editableProduct.originalPrice || ''}
                      onChange={(e) => setEditableProduct({...editableProduct, originalPrice: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '2px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                      placeholder="€49.99"
                    />
                  </div>
                </div>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
                  gap: '12px', 
                  fontSize: '14px', 
                  color: '#6b7280',
                  backgroundColor: '#f9fafb',
                  padding: '16px',
                  borderRadius: '8px'
                }}>
                  <div><strong style={{ color: '#374151' }}>Rating:</strong> ⭐ {editableProduct.rating}</div>
                  <div><strong style={{ color: '#374151' }}>Reviews:</strong> {editableProduct.reviews}</div>
                  <div><strong style={{ color: '#374151' }}>Seller:</strong> {editableProduct.seller}</div>
                  <div><strong style={{ color: '#374151' }}>ID:</strong> {editableProduct.productId}</div>
                </div>
                
                <div>
                  <p style={{ color: '#6b7280', fontSize: '14px', lineHeight: '1.5', margin: 0 }}>
                    <strong>Description:</strong> {editableProduct.description}
                  </p>
                </div>
                
                <a
                  href={editableProduct.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#2563eb',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  <ExternalLink style={{ height: '14px', width: '14px' }} />
                  <span>View Original Listing</span>
                </a>

                <div style={{ 
                  backgroundColor: '#fef3c7', 
                  border: '1px solid #f59e0b', 
                  borderRadius: '6px', 
                  padding: '12px', 
                  fontSize: '14px', 
                  color: '#92400e' 
                }}>
                  💡 <strong>Tip:</strong> Edit the title and price above to optimize for your customers. The original data is preserved.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products List */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Your Products ({products.length})</h3>
          </div>
          
          {products.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg mb-2">No products yet</p>
              <p>Import your first product from AliExpress to get started</p>
            </div>
          ) : (
            <div className="grid gap-6 p-6">
              {products.map((product) => (
                <div key={product.id} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-20 h-20 object-cover rounded-md border"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop';
                    }}
                  />
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-medium text-gray-900 truncate">{product.title}</h4>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-green-600 font-semibold">{product.price}</span>
                      <span className="text-gray-500">ID: {product.productId}</span>
                      {product.rating && (
                        <span className="text-gray-500">⭐ {product.rating}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEditProduct(product.id)}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DropshippingAdmin;