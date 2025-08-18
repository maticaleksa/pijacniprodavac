// Updated: src/components/CustomerStore.js
"use client"

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, ShoppingCart, Filter } from 'lucide-react';
import ProductCard from './ProductCard';
import CheckoutForm from './CheckoutForm';
import AppLayout from './AppLayout';

const CustomerStore = () => {
 const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [priceRange, setPriceRange] = useState([0, 1000]);
    const [sortBy, setSortBy] = useState('newest');
    const [showFilters, setShowFilters] = useState(false);
    const [isClient, setIsClient] = useState(false);

    // Zustand store
    const {
        cart,
        showCheckout,
        orderPlaced,
        orderLoading,
        addToCart,
        updateCartQuantity,
        getCartTotal,
        getCartItemCount,
        openCheckout,
        closeCheckout,
        placeOrder
    } = useCartStore();

    useEffect(() => setIsClient(true), []);

    useEffect(() => {
        if (!isClient) return;
        if (showCheckout) {
            const prev = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = prev;
            };
        }
    }, [showCheckout, isClient]);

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
            }
        } catch (err) {
            console.error('Error fetching products:', err);
        }
    };

    useEffect(() => {
        const savedCart = localStorage.getItem('customer_cart');
        if (savedCart) setCart(JSON.parse(savedCart));
    }, []);

    useEffect(() => {
        localStorage.setItem('customer_cart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        let filtered = products.filter(product => {
            const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.description.toLowerCase().includes(searchTerm.toLowerCase());
            const price = parseFloat(product.price.replace(/[^\d.]/g, ''));
            const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
            return matchesSearch && matchesPrice;
        });

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'price-low':
                    return parseFloat(a.price.replace(/[^\d.]/g, '')) - parseFloat(b.price.replace(/[^\d.]/g, ''));
                case 'price-high':
                    return parseFloat(b.price.replace(/[^\d.]/g, '')) - parseFloat(a.price.replace(/[^\d.]/g, ''));
                case 'rating':
                    return parseFloat(b.rating) - parseFloat(a.rating);
                default:
                    return b.id - a.id;
            }
        });

        setFilteredProducts(filtered);
    }, [products, searchTerm, priceRange, sortBy]);

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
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

    const handleCheckout = () => {
        setShowCheckout(true);
    };

    const handleOrderSubmit = async (orderResult) => {
        if (orderResult.success) {
            setCart([]);
            setShowCheckout(false);
            setOrderPlaced(true);
            setTimeout(() => setOrderPlaced(false), 5000);
        } else {
            alert('Failed to place order');
        }
    };

    return (
        <AppLayout>
            <div className="min-h-screen bg-[#f5f6fa] font-sans">
                <StoreHeader
                    title="DropShip Store"
                    cartCount={getCartItemCount()}
                    onCheckout={handleCheckout}
                />

                <div className="bg-white shadow-sm border-b border-gray-200">
                    <div className="max-w-7xl mx-auto p-4">
                        <div className="flex gap-3 items-center flex-wrap">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
                                />
                            </div>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
                            >
                                <option value="newest">Newest First</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="rating">Highest Rated</option>
                            </select>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`flex items-center gap-1.5 px-4 py-2.5 border rounded-lg text-sm transition-colors ${showFilters
                                    ? 'bg-[#ff6b35] text-white border-[#ff6b35]'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                            >
                                <Filter className="h-4 w-4" />
                                Filters
                            </button>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto py-8 px-4">
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">
                            Products ({filteredProducts.length})
                        </h2>
                    </div>
                    {filteredProducts.length === 0 ? (
                        <div className="text-center py-16 px-4 bg-white rounded-lg shadow-md">
                            <div className="text-5xl mb-4">:)</div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                No products found
                            </h3>
                            <p className="text-gray-600">
                                {products.length === 0
                                    ? "No products available right now."
                                    : "Try adjusting your search or filters."}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onAddToCart={addToCart}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {showCheckout && isClient && createPortal(
                    <CheckoutForm
                        onSubmit={handleOrderSubmit}
                        onClose={() => setShowCheckout(false)}
                        cartItems={cart}
                        total={getCartTotal()}
                        isLoading={orderLoading}
                    />,
                    document.body
                )}

                {orderPlaced && (
                    <div className="fixed top-5 right-5 bg-green-50 border border-green-500 rounded-lg p-4 shadow-lg z-50 max-w-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                ✓
                            </div>
                            <div>
                                <h4 className="text-base font-semibold text-green-800 mb-1">
                                    Order Placed Successfully!
                                </h4>
                                <p className="text-sm text-green-600">
                                    We will contact you with payment details.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {cart.length > 0 && !showCheckout && (
                    <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-3 sm:right-5 z-40">
                        <div className="w-[92vw] sm:w-[22rem] bg-white rounded-xl shadow-xl border border-gray-200 p-5">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                Cart ({getCartItemCount()} items)
                            </h3>
                            <div className="max-h-[30vh] sm:max-h-[40vh] overflow-y-auto mb-4 pr-1">
                                {cart.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between text-sm mb-3">
                                        <span className="flex-1 mr-3 overflow-hidden text-ellipsis whitespace-nowrap">
                                            {item.title}
                                        </span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                                className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer text-sm font-bold hover:bg-gray-200"
                                            >
                                                -
                                            </button>
                                            <span className="min-w-[20px] text-center font-semibold">{item.quantity}</span>
                                            <button
                                                type="button"
                                                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                                className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer text-sm font-bold hover:bg-gray-200"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-gray-200 pt-4">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-lg font-bold text-gray-900">Total:</span>
                                    <span className="text-lg font-bold text-[#ff6b35]">€{getCartTotal().toFixed(2)}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleCheckout}
                                    className="w-full py-3 px-6 bg-[#ff6b35] text-white rounded-lg text-base font-semibold hover:bg-[#ff5720] transition-colors flex items-center justify-center gap-2"
                                >
                                    <ShoppingCart className="h-4 w-4" />
                                    Checkout
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default CustomerStore;
