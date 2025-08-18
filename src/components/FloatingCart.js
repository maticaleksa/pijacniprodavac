// FloatingCart.js - Converted to Tailwind CSS
import React from 'react';
import { ShoppingCart } from 'lucide-react';

const FloatingCart = ({ cart, onCheckout, updateCartQuantity }) => {
  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.price?.replace(/[^\d.]/g, '') || '0');
      return total + (price * item.quantity);
    }, 0);
  };

  if (cart.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-2xl shadow-2xl border border-gray-200 w-80 max-w-[90vw] z-50 max-h-[70vh] flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-2xl">
        <h3 className="text-lg font-semibold m-0">
          Cart ({getCartItemCount()} items)
        </h3>
      </div>
      
      {/* Items List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {cart.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
            <span 
              className="text-sm font-medium text-gray-800 flex-1 mr-3 truncate" 
              title={item.title}
            >
              {item.title}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                className="w-7 h-7 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-bold rounded-full flex items-center justify-center transition-colors duration-200 border-none cursor-pointer"
              >
                -
              </button>
              <span className="text-sm font-semibold text-gray-800 min-w-[24px] text-center">
                {item.quantity}
              </span>
              <button
                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                className="w-7 h-7 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-bold rounded-full flex items-center justify-center transition-colors duration-200 border-none cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
        <div className="flex justify-between items-center mb-3">
          <span className="font-semibold text-gray-800">Total:</span>
          <span className="text-xl font-bold text-blue-600">
            €{getCartTotal().toFixed(2)}
          </span>
        </div>
        <button 
          onClick={onCheckout} 
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors duration-200 border-none cursor-pointer"
        >
          <ShoppingCart className="h-4 w-4" />
          Checkout
        </button>
      </div>
    </div>
  );
};

export default FloatingCart;