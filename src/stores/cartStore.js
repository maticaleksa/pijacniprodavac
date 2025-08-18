// src/stores/cartStore.js - Enhanced version
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      // State
      cart: [],
      showCheckout: false,
      orderPlaced: false,
      orderLoading: false,
      lastOrderId: null,

      // Cart Actions
      addToCart: (product) => {
        set((state) => {
          const existing = state.cart.find(item => item.id === product.id);
          if (existing) {
            return {
              cart: state.cart.map(item =>
                item.id === product.id 
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              )
            };
          }
          return {
            cart: [...state.cart, { ...product, quantity: 1 }]
          };
        });
        
        // Dispatch custom event for real-time updates
        window.dispatchEvent(new CustomEvent('cartUpdated', {
          detail: { action: 'add', productId: product.id }
        }));
      },

      removeFromCart: (productId) => {
        set((state) => ({
          cart: state.cart.filter(item => item.id !== productId)
        }));
        window.dispatchEvent(new CustomEvent('cartUpdated', {
          detail: { action: 'remove', productId }
        }));
      },

      updateCartQuantity: (productId, quantity) => {
        if (quantity === 0) {
          get().removeFromCart(productId);
          return;
        }
        set((state) => ({
          cart: state.cart.map(item =>
            item.id === productId ? { ...item, quantity } : item
          )
        }));
        window.dispatchEvent(new CustomEvent('cartUpdated', {
          detail: { action: 'update', productId, quantity }
        }));
      },

      clearCart: () => {
        set({ cart: [] });
        window.dispatchEvent(new CustomEvent('cartUpdated', {
          detail: { action: 'clear' }
        }));
      },

      // Checkout Actions
      openCheckout: () => set({ showCheckout: true }),
      closeCheckout: () => set({ showCheckout: false }),

      // Order Actions
      placeOrder: async (orderData) => {
        set({ orderLoading: true });
        try {
          const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...orderData,
              items: get().cart,
              total: get().getCartTotal(),
              timestamp: new Date().toISOString()
            })
          });
          
          const result = await response.json();
          
          if (result.success) {
            set({ 
              orderPlaced: true, 
              orderLoading: false,
              lastOrderId: result.orderId,
              cart: [], // Clear cart after successful order
              showCheckout: false
            });
            
            // Auto-hide success message after 5 seconds
            setTimeout(() => {
              set({ orderPlaced: false });
            }, 5000);
            
            window.dispatchEvent(new CustomEvent('orderPlaced', {
              detail: { orderId: result.orderId }
            }));
            
            return { success: true, orderId: result.orderId };
          } else {
            throw new Error(result.error || 'Order failed');
          }
        } catch (error) {
          set({ orderLoading: false });
          console.error('Order failed:', error);
          return { success: false, error: error.message };
        }
      },

      // Computed values
      getCartTotal: () => {
        const { cart } = get();
        return cart.reduce((total, item) => {
          const price = parseFloat(item.price.replace(/[^\d.]/g, ''));
          return total + (price * item.quantity);
        }, 0);
      },

      getCartItemCount: () => {
        const { cart } = get();
        return cart.reduce((count, item) => count + item.quantity, 0);
      },

      // Helper functions
      isProductInCart: (productId) => {
        const { cart } = get();
        return cart.some(item => item.id === productId);
      },

      getProductQuantity: (productId) => {
        const { cart } = get();
        const item = cart.find(item => item.id === productId);
        return item ? item.quantity : 0;
      },

      // Get cart summary for display
      getCartSummary: () => {
        const { cart } = get();
        return {
          items: cart,
          itemCount: get().getCartItemCount(),
          total: get().getCartTotal(),
          isEmpty: cart.length === 0
        };
      },
    }),
    {
      name: 'cart-storage', // localStorage key
      // Only persist essential state
      partialize: (state) => ({
        cart: state.cart,
        lastOrderId: state.lastOrderId,
      }),
      // Handle storage events for cross-tab synchronization
      onRehydrateStorage: () => (state) => {
        console.log('Cart hydration finished', state);
        // Dispatch event when cart is loaded from storage
        if (state?.cart?.length > 0) {
          window.dispatchEvent(new CustomEvent('cartHydrated', {
            detail: { itemCount: state.cart.length }
          }));
        }
      },
    }
  )
);

export default useCartStore;