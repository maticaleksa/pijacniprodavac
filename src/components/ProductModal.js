"use client"

import React from 'react';
import { ShoppingCart, Star, X, ExternalLink } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';

const ProductModal = ({ product, onClose, onAddToCart }) => {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      zIndex: 50
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        maxWidth: '1000px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
        <div style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: 0, flex: 1, paddingRight: '16px' }}>
              {product.title}
            </h2>
            <button
              onClick={onClose}
              style={{
                padding: '8px',
                backgroundColor: '#f3f4f6',
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            >
              <X style={{ height: '20px', width: '20px', color: '#6b7280' }} />
            </button>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 768 ? '1fr 1fr' : '1fr', gap: '32px' }}>
            <div>
              <ImageWithFallback
                src={product.image}
                alt={product.title}
                containerStyle={{
                  height: '400px',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb'
                }}
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '32px', fontWeight: 'bold', color: '#059669' }}>{product.price}</span>
                {product.originalPrice && (
                  <span style={{ fontSize: '24px', color: '#9ca3af', textDecoration: 'line-through' }}>{product.originalPrice}</span>
                )}
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Star style={{ height: '20px', width: '20px', color: '#fbbf24', fill: '#fbbf24' }} />
                  <span style={{ marginLeft: '4px', fontWeight: '600', fontSize: '16px' }}>{product.rating}</span>
                </div>
                <span style={{ color: '#6b7280' }}>({product.reviews} reviews)</span>
              </div>
              
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '8px', 
                fontSize: '14px', 
                color: '#6b7280',
                backgroundColor: '#f9fafb',
                padding: '16px',
                borderRadius: '8px'
              }}>
                <div><strong style={{ color: '#374151' }}>Seller:</strong> {product.seller}</div>
                <div><strong style={{ color: '#374151' }}>Shipping:</strong> {product.shipping}</div>
                <div><strong style={{ color: '#374151' }}>Product ID:</strong> {product.productId}</div>
              </div>
              
              <p style={{ color: '#374151', lineHeight: '1.6', fontSize: '15px' }}>{product.description}</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button
                  onClick={() => onAddToCart(product)}
                  style={{
                    width: '100%',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    padding: '16px 24px',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                >
                  <ShoppingCart style={{ height: '20px', width: '20px' }} />
                  <span>Add to Cart</span>
                </button>
                
                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '100%',
                    border: '2px solid #d1d5db',
                    color: '#374151',
                    padding: '16px 24px',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                    e.currentTarget.style.borderColor = '#9ca3af';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }}
                >
                  <ExternalLink style={{ height: '18px', width: '18px' }} />
                  <span>View Original</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;