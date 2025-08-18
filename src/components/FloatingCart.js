"use client"

import React from 'react';
import { ShoppingCart } from 'lucide-react';

const FloatingCart = ({ 
  cart, 
  getCartItemCount, 
  getCartTotal, 
  updateCartQuantity, 
  onCheckout 
}) => {
  if (cart.length === 0) return null;

  return (
    <>
      <style jsx>{`
        .floating-cart {
          position: fixed;
          bottom: 20px;
          right: 20px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border: 1px solid #e5e7eb;
          padding: 16px;
          z-index: 40;
          width: 280px;
          max-width: calc(100vw - 40px);
        }
        
        .cart-header {
          font-size: 16px;
          font-weight: 600;
          color: #111827;
          margin-bottom: 12px;
          margin: 0;
        }
        
        .cart-items {
          max-height: 120px;
          overflow-y: auto;
          margin-bottom: 12px;
        }
        
        .cart-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          gap: 8px;
        }
        
        .item-name {
          flex: 1;
          font-size: 13px;
          color: #6b7280;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
          max-width: 140px;
        }
        
        .quantity-controls {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        
        .qty-button {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: #f3f4f6;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 12px;
          font-weight: bold;
          color: #374151;
          transition: background-color 0.2s ease;
        }
        
        .qty-button:hover {
          background-color: #e5e7eb;
        }
        
        .quantity {
          min-width: 16px;
          text-align: center;
          font-size: 12px;
          font-weight: 600;
          color: #111827;
        }
        
        .cart-footer {
          border-top: 1px solid #e5e7eb;
          padding-top: 12px;
        }
        
        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        
        .total-label {
          font-size: 16px;
          font-weight: bold;
          color: #111827;
        }
        
        .total-amount {
          font-size: 16px;
          font-weight: bold;
          color: #059669;
        }
        
        .checkout-button {
          width: 100%;
          padding: 10px 16px;
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: background-color 0.2s ease;
        }
        
        .checkout-button:hover {
          background-color: #2563eb;
        }
      `}</style>
      
      <div className="floating-cart">
        <h3 className="cart-header">
          Cart ({getCartItemCount()} items)
        </h3>
        
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <span className="item-name" title={item.title}>
                {item.title}
              </span>
              <div className="quantity-controls">
                <button
                  onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                  className="qty-button"
                >
                  -
                </button>
                <span className="quantity">{item.quantity}</span>
                <button
                  onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                  className="qty-button"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="cart-footer">
          <div className="total-row">
            <span className="total-label">Total:</span>
            <span className="total-amount">€{getCartTotal().toFixed(2)}</span>
          </div>
          <button onClick={onCheckout} className="checkout-button">
            <ShoppingCart style={{ height: '14px', width: '14px' }} />
            Checkout
          </button>
        </div>
      </div>
    </>
  );
};

export default FloatingCart;