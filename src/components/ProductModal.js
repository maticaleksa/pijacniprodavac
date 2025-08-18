// ProductModal.js - Converted to Tailwind CSS
import React from 'react';

export default function ProductModal({ product, onClose, onAddToCart }) {
    if (!product) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10"
                >
                    ×
                </button>

                {/* Product Image */}
                <div className="relative">
                    <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-64 sm:h-80 object-cover rounded-t-xl"
                    />
                    <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        {product.discount}% OFF
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Title and Price */}
                    <div className="mb-4">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h2>
                        <div className="flex items-center space-x-3">
                            <span className="text-3xl font-bold text-blue-600">${product.price}</span>
                            {product.originalPrice && (
                                <span className="text-lg text-gray-500 line-through">${product.originalPrice}</span>
                            )}
                        </div>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center mb-4">
                        <div className="flex text-yellow-400 text-lg">
                            {'★'.repeat(5)}
                        </div>
                        <span className="ml-2 text-gray-600">({product.rating || '4.5'} stars)</span>
                    </div>

                    {/* Product Details */}
                    <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-2 text-gray-600">
                        <div><span className="font-semibold text-gray-700">Seller:</span> {product.seller}</div>
                        <div><span className="font-semibold text-gray-700">Shipping:</span> {product.shipping}</div>
                        <div><span className="font-semibold text-gray-700">Product ID:</span> {product.productId}</div>
                    </div>
                    
                    {/* Description */}
                    <p className="text-gray-700 leading-relaxed text-[15px] mb-6">{product.description}</p>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => onAddToCart(product)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-lg border-none text-base font-semibold cursor-pointer flex items-center justify-center gap-2 transition-colors duration-200"
                        >
                            🛒 Add to Cart
                        </button>
                        
                        <button className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-lg border-none text-base font-semibold cursor-pointer transition-colors duration-200">
                            💳 Buy Now
                        </button>
                        
                        <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-lg border-none text-sm font-medium cursor-pointer transition-colors duration-200">
                            ❤️ Add to Wishlist
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}