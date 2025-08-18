// Create: src/app/product/[id]/page.js
"use client"

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ShoppingCart, Star, ExternalLink, ArrowLeft, Share2, Heart } from 'lucide-react';
import ImageWithFallback from '../../../components/ImageWithFallback';

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchProduct(params.id);
    }
  }, [params.id]);

  const fetchProduct = async (id) => {
    try {
      const response = await fetch(`/api/products/${id}`);
      const data = await response.json();
      
      if (data.success) {
        setProduct(data.product);
        
        // Update page title for SEO
        document.title = `${data.product.title} - Your Dropship Store`;
        
        // Update meta description
        const metaDescription = document.querySelector('meta[name="description"]');
        if (metaDescription) {
          metaDescription.setAttribute('content', 
            `${data.product.title} - ${data.product.price}. ${data.product.description.substring(0, 150)}...`
          );
        }
      } else {
        // Product not found
        router.push('/404');
      }
    } catch (error) {
      console.error('Failed to fetch product:', error);
      router.push('/404');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    // Get existing cart
    const existingCart = JSON.parse(localStorage.getItem('customer_cart') || '[]');
    
    // Check if product already in cart
    const existingItem = existingCart.find(item => item.id === product.id);
    
    let updatedCart;
    if (existingItem) {
      // Update quantity
      updatedCart = existingCart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      // Add new item
      updatedCart = [...existingCart, { ...product, quantity }];
    }
    
    // Save to localStorage
    localStorage.setItem('customer_cart', JSON.stringify(updatedCart));
    
    // Show success feedback
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
    
    console.log('Added to cart:', { ...product, quantity });
  };

  const handleBuyNow = () => {
    if (product.url) {
      console.log('🚀 Opening AliExpress URL:', product.url);
      window.open(product.url, '_blank', 'noopener,noreferrer');
    } else {
      console.error('❌ No product URL available');
      alert('Product URL not available. Please contact support.');
    }
  };

  const shareProduct = () => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: `Check out this product: ${product.title}`,
        url: window.location.href,
      });
    } else {
      // Fallback - copy URL to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Product link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f8fafc'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f8fafc'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '48px', color: '#ef4444', margin: '0 0 16px 0' }}>404</h1>
          <p style={{ fontSize: '18px', color: '#6b7280', margin: '0 0 24px 0' }}>Product not found</p>
          <button
            onClick={() => router.push('/')}
            style={{
              padding: '12px 24px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Back to Store
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Navigation Header */}
      <div style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 0'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <button
            onClick={() => router.back()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#f3f4f6',
              border: 'none',
              borderRadius: '6px',
              color: '#374151',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            <ArrowLeft style={{ height: '16px', width: '16px' }} />
            Back
          </button>
          
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#111827',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {product.title}
            </h1>
          </div>

          <button
            onClick={shareProduct}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#f3f4f6',
              border: 'none',
              borderRadius: '6px',
              color: '#374151',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            <Share2 style={{ height: '16px', width: '16px' }} />
            Share
          </button>
        </div>
      </div>

      {/* Product Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '32px 16px'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: window.innerWidth > 768 ? '1fr 1fr' : '1fr',
          gap: '48px',
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '32px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
        }}>
          {/* Product Image */}
          <div>
            <ImageWithFallback
              src={product.image}
              alt={product.title}
              containerStyle={{
                width: '100%',
                height: '500px',
                borderRadius: '12px',
                overflow: 'hidden',
                marginBottom: '16px'
              }}
            />
            
            {/* Image Gallery Placeholder */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              {[1,2,3,4].map(i => (
                <div
                  key={i}
                  style={{
                    width: '60px',
                    height: '60px',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '8px',
                    backgroundImage: `url(${product.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: i === 1 ? 1 : 0.6,
                    cursor: 'pointer',
                    border: i === 1 ? '2px solid #3b82f6' : '2px solid transparent'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#111827',
              marginBottom: '16px',
              lineHeight: '1.3'
            }}>
              {product.title}
            </h1>

            {/* Rating */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {[1,2,3,4,5].map(i => (
                  <Star 
                    key={i}
                    style={{ 
                      height: '18px', 
                      width: '18px', 
                      color: '#fbbf24', 
                      fill: i <= parseFloat(product.rating) ? '#fbbf24' : 'none'
                    }} 
                  />
                ))}
              </div>
              <span style={{ fontSize: '16px', color: '#6b7280', fontWeight: '500' }}>
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            {/* Price */}
            <div style={{
              marginBottom: '32px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '8px'
              }}>
                <span style={{
                  fontSize: '36px',
                  fontWeight: '700',
                  color: '#059669'
                }}>
                  {product.price}
                </span>
                {product.originalPrice && (
                  <span style={{
                    fontSize: '24px',
                    color: '#9ca3af',
                    textDecoration: 'line-through'
                  }}>
                    {product.originalPrice}
                  </span>
                )}
              </div>
              <p style={{
                fontSize: '14px',
                color: '#6b7280',
                margin: 0
              }}>
                Free shipping • Fast delivery
              </p>
            </div>

            {/* Quantity Selector */}
            <div style={{
              marginBottom: '32px'
            }}>
              <label style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#374151',
                display: 'block',
                marginBottom: '8px'
              }}>
                Quantity:
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    backgroundColor: '#f3f4f6',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '18px',
                    fontWeight: 'bold'
                  }}
                >
                  -
                </button>
                <span style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  minWidth: '40px',
                  textAlign: 'center'
                }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    backgroundColor: '#f3f4f6',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '18px',
                    fontWeight: 'bold'
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              marginBottom: '32px'
            }}>
              {/* Buy Now Button */}
              <button
                onClick={handleBuyNow}
                style={{
                  width: '100%',
                  padding: '16px 32px',
                  backgroundColor: '#ff5722',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e64a19'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ff5722'}
              >
                <ExternalLink style={{ height: '20px', width: '20px' }} />
                Buy Now on AliExpress
              </button>

              {/* Add to Cart Button */}
              <button
                onClick={addToCart}
                style={{
                  width: '100%',
                  padding: '16px 32px',
                  backgroundColor: addedToCart ? '#059669' : '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!addedToCart) e.currentTarget.style.backgroundColor = '#2563eb';
                }}
                onMouseLeave={(e) => {
                  if (!addedToCart) e.currentTarget.style.backgroundColor = '#3b82f6';
                }}
              >
                <ShoppingCart style={{ height: '20px', width: '20px' }} />
                {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
              </button>
            </div>

            {/* Product Info */}
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '24px'
            }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '12px'
              }}>
                Product Information
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '8px',
                fontSize: '14px'
              }}>
                <div><strong>Seller:</strong> {product.seller}</div>
                <div><strong>Shipping:</strong> {product.shipping}</div>
                <div><strong>Rating:</strong> {product.rating}/5</div>
                <div><strong>Reviews:</strong> {product.reviews}</div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '12px'
              }}>
                Description
              </h3>
              <p style={{
                fontSize: '16px',
                color: '#6b7280',
                lineHeight: '1.6',
                margin: 0
              }}>
                {product.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}