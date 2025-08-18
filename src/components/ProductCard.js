// Updated: src/components/ProductCard.js
"use client"

import React from 'react';
import { ShoppingCart, Star, Eye, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ImageWithFallback from './ImageWithFallback';

const ProductCard = ({ product, onAddToCart }) => {
  const router = useRouter();

  const handleBuyNow = (e) => {
    e.stopPropagation(); // Prevent navigation to product page
    if (product.url) {
      console.log('🚀 Opening AliExpress URL:', product.url);
      window.open(product.url, '_blank', 'noopener,noreferrer');
    } else {
      console.error('❌ No product URL available');
      alert('Product URL not available. Please contact support.');
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation(); // Prevent navigation to product page
    onAddToCart(product);
  };

  const handleCardClick = () => {
    // Navigate to individual product page
    router.push(`/product/${product.id}`);
  };

  const createProductUrl = () => {
    // Create SEO-friendly URL slug from product title
    const slug = product.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim('-'); // Remove leading/trailing hyphens
    
    return `/product/${product.id}/${slug}`;
  };

  return (
    <div 
      onClick={handleCardClick}
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        height: 'fit-content'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
      }}
    >
      <div style={{ position: 'relative' }}>
        <ImageWithFallback
          src={product.image}
          alt={product.title}
          containerStyle={{
            position: 'relative',
            height: '180px'
          }}
        />
        
        {/* View Details Badge */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            padding: '4px 8px',
            backgroundColor: 'rgba(59, 130, 246, 0.9)',
            borderRadius: '12px',
            fontSize: '12px',
            color: 'white',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Eye style={{ height: '12px', width: '12px' }} />
          View
        </div>
      </div>
      
      <div style={{ padding: '16px' }}>
        <h3 style={{
          fontSize: '15px',
          fontWeight: '600',
          color: '#111827',
          marginBottom: '8px',
          height: '40px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight: '1.3'
        }}>
          {product.title}
        </h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Star style={{ height: '14px', width: '14px', color: '#fbbf24', fill: '#fbbf24' }} />
            <span style={{ fontSize: '13px', color: '#6b7280', marginLeft: '3px', fontWeight: '500' }}>{product.rating}</span>
          </div>
          <span style={{ fontSize: '13px', color: '#9ca3af' }}>({product.reviews})</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#059669' }}>{product.price}</span>
            {product.originalPrice && (
              <span style={{ fontSize: '14px', color: '#9ca3af', textDecoration: 'line-through' }}>{product.originalPrice}</span>
            )}
          </div>
        </div>
        
        {/* Two Button Layout */}
        <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
          {/* Buy Now Button - Primary */}
          <button
            onClick={handleBuyNow}
            style={{
              width: '100%',
              backgroundColor: '#ff5722',
              color: 'white',
              padding: '12px 14px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e64a19';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ff5722';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <ExternalLink style={{ height: '14px', width: '14px' }} />
            <span>Buy Now</span>
          </button>

          {/* Add to Cart Button - Secondary */}
          <button
            onClick={handleAddToCart}
            style={{
              width: '100%',
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '10px 14px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1d4ed8';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#2563eb';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <ShoppingCart style={{ height: '14px', width: '14px' }} />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;