"use client"

import React from 'react';
import { ShoppingCart, Star, Eye } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';

const ProductCard = ({ product, onAddToCart, onViewDetails }) => {
  return (
    <div style={{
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
    }}>
      <div style={{ position: 'relative' }}>
        <ImageWithFallback
          src={product.image}
          alt={product.title}
          containerStyle={{
            position: 'relative',
            height: '180px'
          }}
        />
        <button
          onClick={() => onViewDetails(product)}
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            padding: '6px',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '50%',
            border: 'none',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'white';
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <Eye style={{ height: '16px', width: '16px', color: '#4b5563' }} />
        </button>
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
        
        <button
          onClick={() => onAddToCart(product)}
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
  );
};

export default ProductCard;