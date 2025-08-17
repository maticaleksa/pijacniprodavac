"use client"

import React, { useState } from 'react';
import { ShoppingCart, X, CheckCircle } from 'lucide-react';

const CheckoutForm = ({ onSubmit, onClose, cartItems, total, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [orderLoading, setOrderLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.address) {
      alert('Please fill in all required fields');
      return;
    }

    setOrderLoading(true);

    try {
      console.log('🛒 Creating order directly (payment skipped for testing)...');
      
      // Create order directly - skip payment processing
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          customerAddress: formData.address,
          paymentMethod: 'direct_success', // Mark as direct success
          totalAmount: total,
          triggerWebhook: true, // Trigger automation immediately
          paymentId: 'direct_' + Date.now(),
          items: cartItems.map(item => ({
            productId: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
            quantity: item.quantity
          }))
        }),
      });

      const data = await response.json();

      if (data.success) {
        console.log('✅ Order created successfully:', data.order);
        
        // Call the parent's onSubmit to clear cart and show success
        onSubmit({
          success: true,
          orderId: data.order.id,
          message: 'Order placed successfully!'
        });
        
        // Close the checkout form
        onClose();
        
      } else {
        console.error('❌ Order creation failed:', data.error);
        alert('Failed to create order: ' + data.error);
      }
    } catch (error) {
      console.error('❌ Checkout error:', error);
      alert('Failed to process order. Please try again.');
    } finally {
      setOrderLoading(false);
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
      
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
          maxWidth: '600px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}>
          <div style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: 0 }}>
                Complete Your Order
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

            {/* Order Summary */}
            <div style={{ backgroundColor: '#f9fafb', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '12px' }}>Order Summary</h3>
              {cartItems.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>{item.title} × {item.quantity}</span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                    €{(parseFloat(item.price.replace(/[^\d.]/g, '')) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '12px', marginTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827' }}>Total:</span>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#059669' }}>€{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Customer Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '2px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '2px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                  placeholder="john@example.com"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '2px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                  placeholder="+381 60 123 4567"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                  Shipping Address *
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '2px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    minHeight: '80px',
                    resize: 'vertical'
                  }}
                  placeholder="Street address, city, postal code, country"
                  required
                />
              </div>

              {/* Testing Notice */}
              <div style={{ backgroundColor: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '6px', padding: '12px', fontSize: '14px', color: '#92400e' }}>
                <CheckCircle style={{ height: '16px', width: '16px', display: 'inline', marginRight: '8px' }} />
                <strong>Testing Mode:</strong> Payment is skipped for testing. Order will be created immediately.
              </div>

              <button
                type="submit"
                disabled={isLoading || orderLoading}
                style={{
                  width: '100%',
                  backgroundColor: (isLoading || orderLoading) ? '#9ca3af' : '#059669',
                  color: 'white',
                  padding: '14px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: (isLoading || orderLoading) ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                {(isLoading || orderLoading) ? (
                  <>
                    <div style={{ 
                      width: '16px', 
                      height: '16px', 
                      border: '2px solid #ffffff', 
                      borderTop: '2px solid transparent', 
                      borderRadius: '50%', 
                      animation: 'spin 1s linear infinite' 
                    }}></div>
                    <span>Creating Order...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle style={{ height: '16px', width: '16px' }} />
                    <span>Complete Order - €{total.toFixed(2)}</span>
                  </>
                )}
              </button>
            </form>

            <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '12px', color: '#6b7280' }}>
              💡 Testing mode - real payment integration can be added later
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutForm;