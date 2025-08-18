// Updated: src/components/CustomerStore.js
"use client"

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, ShoppingCart, Filter, Loader2, Grid, List, SlidersHorizontal, Tag, X, Menu } from 'lucide-react';
import ProductCard from './ProductCard';
import CheckoutForm from './CheckoutForm';
import CategoryFilter from './CategoryFilter';
import AppLayout from './AppLayout';
import useCartStore from '@/stores/cartStore';
import useProductStore from '@/stores/productStore';

const CustomerStore = () => {
    // Local UI state
    const [showFilters, setShowFilters] = useState(false);
    const [showMobileCategories, setShowMobileCategories] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

    // Cart store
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
        clearCart
    } = useCartStore();

    // Product store with categories
    const {
        filteredProducts,
        isLoading: productsLoading,
        error: productsError,
        searchTerm,
        selectedCategory,
        selectedSubcategory,
        priceRange,
        sortBy,
        setSearchTerm,
        setSelectedCategory,
        setSelectedSubcategory,
        setPriceRange,
        setSortBy,
        clearFilters,
        fetchProducts,
        getProductCount,
        getMaxPrice,
        getCategoryDisplayName,
        getAvailableCategories,
        getCategoryProductCount,
        getSubcategoryProductCount
    } = useProductStore();

    useEffect(() => setIsClient(true), []);

    // Handle body scroll when checkout is open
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

    // Fetch products on mount
    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // Handle order submission
    const handleOrderSubmit = async (orderResult) => {
        if (orderResult.success) {
            clearCart();
            closeCheckout();
        } else {
            alert('Neuspešno kreiranje porudžbine');
        }
    };

    // Handle adding to cart with visual feedback
    const handleAddToCart = (product) => {
        addToCart(product);
    };

    // Check if any filters are active
    const hasActiveFilters = searchTerm || selectedCategory || selectedSubcategory || 
                            priceRange[0] > 0 || priceRange[1] < getMaxPrice() || sortBy !== 'newest';

    return (
        <AppLayout>
            <div className="min-h-screen bg-[#f5f6fa] font-sans">
                {/* Search and Filter Bar */}
                <div className="bg-white shadow-sm border-b border-gray-200 sticky top-16 z-30">
                    <div className="max-w-7xl mx-auto p-4">
                        <div className="flex gap-3 items-center flex-wrap">
                            {/* Search Input */}
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Pretražite proizvode..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
                                />
                            </div>

                            {/* Sort Dropdown */}
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent min-w-[140px]"
                            >
                                <option value="newest">Najnoviji</option>
                                <option value="price-low">Cena: Niska → Visoka</option>
                                <option value="price-high">Cena: Visoka → Niska</option>
                                <option value="rating">Najbolje ocenjeni</option>
                                <option value="name">Ime A-Z</option>
                                <option value="popularity">Najpopularniji</option>
                            </select>

                            {/* View Mode Toggle */}
                            <div className="hidden sm:flex border border-gray-300 rounded-lg overflow-hidden">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-2.5 ${viewMode === 'grid' ? 'bg-[#ff6b35] text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                                >
                                    <Grid className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-2.5 ${viewMode === 'list' ? 'bg-[#ff6b35] text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                                >
                                    <List className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Filter Toggle */}
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`flex items-center gap-1.5 px-4 py-2.5 border rounded-lg text-sm transition-colors ${showFilters
                                    ? 'bg-[#ff6b35] text-white border-[#ff6b35]'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                            >
                                <SlidersHorizontal className="h-4 w-4" />
                                Filteri
                                {hasActiveFilters && (
                                    <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                                        !
                                    </span>
                                )}
                            </button>

                            {/* Mobile Categories Toggle */}
                            <button
                                onClick={() => setShowMobileCategories(!showMobileCategories)}
                                className="lg:hidden flex items-center gap-1.5 px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white text-gray-700 hover:bg-gray-50"
                            >
                                <Tag className="h-4 w-4" />
                                Kategorije
                            </button>
                        </div>

                        {/* Active Category Display */}
                        {(selectedCategory || selectedSubcategory) && (
                            <div className="mt-3 flex items-center gap-2 text-sm">
                                <span className="text-gray-600">Kategorija:</span>
                                {selectedCategory && (
                                    <span className="bg-[#ff6b35] text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                                        {getCategoryDisplayName(selectedCategory)}
                                        <button
                                            onClick={() => setSelectedCategory('')}
                                            className="hover:bg-white/20 rounded-full p-0.5"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                                {selectedSubcategory && (
                                    <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                                        {selectedSubcategory}
                                        <button
                                            onClick={() => setSelectedSubcategory('')}
                                            className="hover:bg-white/20 rounded-full p-0.5"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Expandable Price Filters */}
                        {showFilters && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Price Range */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Cenovni opseg: €{priceRange[0]} - €{priceRange[1]}
                                        </label>
                                        <div className="space-y-2">
                                            <div className="flex gap-2 items-center">
                                                <span className="text-xs text-gray-500 w-8">€0</span>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max={getMaxPrice()}
                                                    step="10"
                                                    value={priceRange[0]}
                                                    onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
                                                    className="flex-1"
                                                />
                                                <span className="text-xs text-gray-500 w-12">€{getMaxPrice()}</span>
                                            </div>
                                            <div className="flex gap-2 items-center">
                                                <span className="text-xs text-gray-500 w-8">€0</span>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max={getMaxPrice()}
                                                    step="10"
                                                    value={priceRange[1]}
                                                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                                                    className="flex-1"
                                                />
                                                <span className="text-xs text-gray-500 w-12">€{getMaxPrice()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Filter Actions */}
                                    <div className="flex items-end gap-2">
                                        <button
                                            onClick={clearFilters}
                                            className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                        >
                                            Očisti sve filtere
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-7xl mx-auto py-8 px-4">
                    <div className="flex gap-6">
                        {/* Desktop Category Sidebar */}
                        <div className="hidden lg:block w-80 shrink-0">
                            <div className="sticky top-32">
                                <CategoryFilter />
                            </div>
                        </div>

                        {/* Mobile Category Overlay */}
                        {showMobileCategories && (
                            <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50" onClick={() => setShowMobileCategories(false)}>
                                <div className="absolute top-0 left-0 w-80 max-w-[85vw] h-full bg-white overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                                    <div className="p-4">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900">Kategorije</h3>
                                            <button
                                                onClick={() => setShowMobileCategories(false)}
                                                className="p-2 hover:bg-gray-100 rounded-lg"
                                            >
                                                <X className="h-5 w-5" />
                                            </button>
                                        </div>
                                        <CategoryFilter />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Products Section */}
                        <div className="flex-1 min-w-0">
                            {/* Section Header */}
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-xl font-semibold text-gray-900">
                                    Proizvodi ({getProductCount()})
                                </h2>
                                
                                {/* Clear Filters Link */}
                                {hasActiveFilters && (
                                    <button
                                        onClick={clearFilters}
                                        className="text-sm text-[#ff6b35] hover:text-[#ff5720] font-medium"
                                    >
                                        Očisti filtere
                                    </button>
                                )}
                            </div>
                            
                            {/* Loading State */}
                            {productsLoading && (
                                <div className="flex justify-center items-center py-16">
                                    <div className="flex items-center gap-3 text-gray-600">
                                        <Loader2 className="h-6 w-6 animate-spin" />
                                        <span>Učitavanje proizvoda...</span>
                                    </div>
                                </div>
                            )}

                            {/* Error State */}
                            {productsError && !productsLoading && (
                                <div className="text-center py-16 px-4 bg-white rounded-lg shadow-md border border-red-200">
                                    <div className="text-5xl mb-4 text-red-400">⚠️</div>
                                    <h3 className="text-lg font-semibold text-red-800 mb-2">
                                        Greška pri učitavanju proizvoda
                                    </h3>
                                    <p className="text-red-600 mb-4">{productsError}</p>
                                    <button
                                        onClick={fetchProducts}
                                        className="px-4 py-2 bg-[#ff6b35] text-white rounded-lg hover:bg-[#ff5720] transition-colors"
                                    >
                                        Pokušaj ponovo
                                    </button>
                                </div>
                            )}

                            {/* No Products Found */}
                            {!productsLoading && !productsError && filteredProducts.length === 0 && (
                                <div className="text-center py-16 px-4 bg-white rounded-lg shadow-md">
                                    <div className="text-5xl mb-4">🔍</div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        Nisu pronađeni proizvodi
                                    </h3>
                                    <p className="text-gray-600 mb-4">
                                        Pokušajte da promenite pretragu ili filtere da biste pronašli ono što tražite.
                                    </p>
                                    <button
                                        onClick={clearFilters}
                                        className="px-4 py-2 bg-[#ff6b35] text-white rounded-lg hover:bg-[#ff5720] transition-colors"
                                    >
                                        Očisti filtere
                                    </button>
                                </div>
                            )}

                            {/* Products Grid/List */}
                            {!productsLoading && !productsError && filteredProducts.length > 0 && (
                                <div className={`${
                                    viewMode === 'grid' 
                                        ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' 
                                        : 'space-y-4'
                                }`}>
                                    {filteredProducts.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            onAddToCart={() => handleAddToCart(product)}
                                            isInCart={cart.some(item => item.id === product.id)}
                                            viewMode={viewMode}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Checkout Modal */}
                {showCheckout && isClient && createPortal(
                    <CheckoutForm
                        onSubmit={handleOrderSubmit}
                        onClose={closeCheckout}
                        cartItems={cart}
                        total={getCartTotal()}
                        isLoading={orderLoading}
                    />,
                    document.body
                )}

                {/* Order Success Notification */}
                {orderPlaced && (
                    <div className="fixed top-5 right-5 bg-green-50 border border-green-500 rounded-lg p-4 shadow-lg z-50 max-w-sm animate-fade-in">
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                ✓
                            </div>
                            <div>
                                <h4 className="text-base font-semibold text-green-800 mb-1">
                                    Porudžbina je uspešno poslata!
                                </h4>
                                <p className="text-sm text-green-600">
                                    Kontaktiraćemo vas sa detaljima plaćanja.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Floating Cart Summary */}
                {cart.length > 0 && !showCheckout && (
                    <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-3 sm:right-5 z-40">
                        <div className="w-[92vw] sm:w-[22rem] bg-white rounded-xl shadow-xl border border-gray-200 p-5 animate-slide-up">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Korpa ({getCartItemCount()})
                                </h3>
                                <button
                                    onClick={clearCart}
                                    className="text-xs text-red-600 hover:text-red-800"
                                >
                                    Očisti
                                </button>
                            </div>
                            
                            <div className="max-h-[30vh] sm:max-h-[40vh] overflow-y-auto mb-4 pr-1">
                                {cart.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between text-sm mb-3 p-2 hover:bg-gray-50 rounded cart-item">
                                        <span className="flex-1 mr-3 overflow-hidden text-ellipsis whitespace-nowrap font-medium">
                                            {item.title}
                                        </span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                                className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer text-sm font-bold hover:bg-gray-200 transition-colors quantity-btn"
                                            >
                                                -
                                            </button>
                                            <span className="min-w-[20px] text-center font-semibold text-[#ff6b35]">
                                                {item.quantity}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                                className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer text-sm font-bold hover:bg-gray-200 transition-colors quantity-btn"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="border-t border-gray-200 pt-4">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-lg font-bold text-gray-900">Ukupno:</span>
                                    <span className="text-lg font-bold text-[#ff6b35]">
                                        €{getCartTotal().toFixed(2)}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={openCheckout}
                                    className="w-full py-3 px-6 bg-[#ff6b35] text-white rounded-lg text-base font-semibold hover:bg-[#ff5720] transition-colors flex items-center justify-center gap-2 transform hover:scale-105 transition-transform add-to-cart-btn"
                                >
                                    <ShoppingCart className="h-4 w-4" />
                                    Kupi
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