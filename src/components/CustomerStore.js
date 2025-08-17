"use client"

import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Filter } from 'lucide-react';
import ProductCard from './ProductCard';
import ProductModal from './ProductModal';
import CheckoutForm from './CheckoutForm';

const CustomerStore = () => {
  // State management
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);

  // Load products from database
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.products);
        setFilteredProducts(data.products);
      } else {
        console.error('Failed to load products:', data.error);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  // Cart persistence
  useEffect(() => {
    const savedCart = localStorage.getItem('customer_cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('customer_cart', JSON.stringify(cart));
  }, [cart]);

  // Filter and search products
  useEffect(() => {
    let filtered = products.filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const price = parseFloat(product.price.replace(/[^\d.]/g, ''));
      const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
      
      return matchesSearch && matchesPrice;
    });

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return parseFloat(a.price.replace(/[^\d.]/g, '')) - parseFloat(b.price.replace(/[^\d.]/g, ''));
        case 'price-high':
          return parseFloat(b.price.replace(/[^\d.]/g, '')) - parseFloat(a.price.replace(/[^\d.]/g, ''));
        case 'rating':
          return parseFloat(b.rating) - parseFloat(a.rating);
        case 'newest':
        default:
          return b.id - a.id;
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, priceRange, sortBy]);

  // Cart functions
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity === 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => 
      item.id === productId ? { ...item, quantity } : item
    ));
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.price.replace(/[^\d.]/g, ''));
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // Order functions
  const handleCheckout = () => {
    setShowCheckout(true);
  };

//   const handleOrderSubmit = async (customerData) => {
//     setOrderLoading(true);
    
//     try {
//       const orderData = {
//         customerName: customerData.name,
//         customerEmail: customerData.email,
//         customerPhone: customerData.phone,
//         customerAddress: customerData.address,
//         paymentMethod: customerData.paymentMethod,
//         totalAmount: getCartTotal(),
//         items: cart.map(item => ({
//           productId: item.id,
//           title: item.title,
//           price: item.price,
//           image: item.image,
//           quantity: item.quantity
//         }))
//       };

//       const response = await fetch('/api/orders', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(orderData),
//       });

//       const data = await response.json();

//       if (data.success) {
//         // Clear cart and show success
//         setCart([]);
//         setShowCheckout(false);
//         setOrderPlaced(true);
        
//         // Auto-hide success message after 5 seconds
//         setTimeout(() => setOrderPlaced(false), 5000);
//       } else {
//         alert('Failed to place order: ' + data.error);
//       }
//     } catch (error) {
//       console.error('Checkout error:', error);
//       alert('Failed to place order. Please try again.');
//     } finally {
//       setOrderLoading(false);
//     }
//   };

// when u need to immplement actual payment use method above
const handleOrderSubmit = async (orderResult) => {
  if (orderResult.success) {
    // Clear cart and show success
    setCart([]);
    setShowCheckout(false);
    setOrderPlaced(true);
    
    console.log('🎉 Order placed successfully:', orderResult);
    
    // Auto-hide success message after 5 seconds
    setTimeout(() => setOrderPlaced(false), 5000);
  } else {
    alert('Failed to place order');
  }
};
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: 'white', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', 
        borderBottom: '1px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShoppingCart style={{ height: '32px', width: '32px', color: '#2563eb' }} />
              <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: 0 }}>DropShip Store</h1>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  height: '18px', 
                  width: '18px', 
                  color: '#9ca3af' 
                }} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    paddingLeft: '40px',
                    paddingRight: '16px',
                    paddingTop: '10px',
                    paddingBottom: '10px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    width: '300px',
                    transition: 'all 0.2s ease',
                    outline: 'none'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#2563eb';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                style={{
                  padding: '10px',
                  color: '#4b5563',
                  backgroundColor: showFilters ? '#dbeafe' : 'transparent',
                  borderRadius: '8px',
                  border: '2px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!showFilters) e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  if (!showFilters) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Filter style={{ height: '20px', width: '20px' }} />
              </button>
              
              <div style={{ position: 'relative' }}>
                <ShoppingCart style={{ height: '24px', width: '24px', color: '#4b5563' }} />
                {getCartItemCount() > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-8px',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {getCartItemCount()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '16px' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '4px' }}>
                  Sort by
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    border: '2px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    fontSize: '14px',
                    backgroundColor: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 16px' }}>
        {/* Results Summary */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', margin: 0 }}>
            {filteredProducts.length} Products Found
            {searchTerm && (
              <span style={{ color: '#6b7280', fontWeight: 'normal' }}> for "{searchTerm}"</span>
            )}
          </h2>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: '64px', paddingBottom: '64px' }}>
            <ShoppingCart style={{ height: '48px', width: '48px', margin: '0 auto 16px', color: '#9ca3af' }} />
            <p style={{ fontSize: '20px', color: '#6b7280', marginBottom: '8px', fontWeight: '500' }}>No products found</p>
            <p style={{ color: '#9ca3af', fontSize: '16px' }}>
              {products.length === 0 
                ? "No products have been added to the store yet." 
                : "Try adjusting your search or filters."
              }
            </p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: window.innerWidth > 1024 ? 'repeat(4, 1fr)' : window.innerWidth > 768 ? 'repeat(3, 1fr)' : '1fr',
            gap: '20px' 
          }}>
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={addToCart}
                onViewDetails={setSelectedProduct}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      {/* Checkout Form */}
      {showCheckout && (
        <CheckoutForm
          onSubmit={handleOrderSubmit}
          onClose={() => setShowCheckout(false)}
          cartItems={cart}
          total={getCartTotal()}
          isLoading={orderLoading}
        />
      )}

      {/* Order Success Message */}
      {orderPlaced && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#dcfce7',
          border: '1px solid #16a34a',
          borderRadius: '8px',
          padding: '16px 20px',
          boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1)',
          zIndex: 50,
          maxWidth: '400px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: '20px', 
              height: '20px', 
              backgroundColor: '#16a34a', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              ✓
            </div>
            <div>
              <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', margin: 0, marginBottom: '4px' }}>
                Order Placed Successfully!
              </h4>
              <p style={{ fontSize: '14px', color: '#16a34a', margin: 0 }}>
                We'll contact you within 24 hours with payment details.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb',
          padding: '20px',
          zIndex: 40,
          minWidth: '300px'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '16px', margin: 0 }}>
            Cart ({getCartItemCount()} items)
          </h3>
          <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '16px' }}>
            {cart.map((item) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '14px', marginBottom: '12px' }}>
                <span style={{ flex: 1, marginRight: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.title}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold'
                    }}
                  >
                    -
                  </button>
                  <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: '600' }}>{item.quantity}</span>
                  <button
                    onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold'
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
              <span>Total: €{getCartTotal().toFixed(2)}</span>
            </div>
            <button 
              onClick={handleCheckout}
              style={{
                width: '100%',
                backgroundColor: '#059669',
                color: 'white',
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#047857'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#059669'}
            >
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerStore;