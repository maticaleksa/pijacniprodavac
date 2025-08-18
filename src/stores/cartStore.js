// src/stores/cartStore.js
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
        window.dispatchEvent(new CustomEvent('cartUpdated'));
      },

      removeFromCart: (productId) => {
        set((state) => ({
          cart: state.cart.filter(item => item.id !== productId)
        }));
        window.dispatchEvent(new CustomEvent('cartUpdated'));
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
        window.dispatchEvent(new CustomEvent('cartUpdated'));
      },

      clearCart: () => {
        set({ cart: [] });
        window.dispatchEvent(new CustomEvent('cartUpdated'));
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
        return cart.reduce((total, item) => total + item.quantity, 0);
      },

      // Checkout Actions
      openCheckout: () => set({ showCheckout: true }),
      closeCheckout: () => set({ showCheckout: false }),

      // Order Actions
      setOrderLoading: (loading) => set({ orderLoading: loading }),
      
      placeOrder: async (orderData) => {
        set({ orderLoading: true });
        
        try {
          const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...orderData,
              totalAmount: get().getCartTotal(),
              paymentMethod: 'manual',
              items: get().cart.map(item => ({
                productId: item.id.toString(),
                title: item.title,
                price: item.price,
                image: item.image,
                quantity: item.quantity
              }))
            }),
          });

          const data = await response.json();
          
          if (data.success) {
            // Clear cart and close checkout
            set({ 
              cart: [], 
              showCheckout: false, 
              orderPlaced: true,
              orderLoading: false 
            });
            
            // Auto-hide success message after 5 seconds
            setTimeout(() => set({ orderPlaced: false }), 5000);
            
            window.dispatchEvent(new CustomEvent('cartUpdated'));
            return { success: true, order: data.order };
          } else {
            set({ orderLoading: false });
            return { success: false, error: data.error };
          }
        } catch (error) {
          console.error('Order error:', error);
          set({ orderLoading: false });
          return { success: false, error: error.message };
        }
      }
    }),
    {
      name: 'cart-storage', // localStorage key
      partialize: (state) => ({ cart: state.cart }), // only persist cart items
    }
  )
);

export default useCartStore;