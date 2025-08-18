// src/components/ProductCard.js
"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Star, Package, ExternalLink, Tag } from 'lucide-react';

const ProductCard = ({ 
  product, 
  onAddToCart, 
  isInCart = false,
  viewMode = 'grid' 
}) => {
  const router = useRouter();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart(product);
  };

  const handleCardClick = () => {
    // Generate slug from product title
    const slug = product.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 60);

    // Navigate to product detail page
    router.push(`/product/${product.id}/${slug}`);
  };

  const price = parseFloat(product.price.replace(/[^\d.]/g, ''));
  const originalPrice = product.originalPrice 
    ? parseFloat(product.originalPrice.replace(/[^\d.]/g, '')) 
    : null;
  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : null;

  if (viewMode === 'list') {
    return (
      <div 
        className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow p-4 cursor-pointer"
        onClick={handleCardClick}
      >
        <div className="flex gap-4">
          {/* Product Image */}
          <div className="w-24 h-24 flex-shrink-0">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover rounded-lg"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop';
              }}
            />
          </div>

          {/* Product Info */}
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 flex-1 mr-4 hover:text-[#ff6b35] transition-colors">
                {product.title}
              </h3>
              
              {/* Category Badge */}
              {product.categoryName && (
                <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded flex-shrink-0">
                  <span>{product.categoryIcon}</span>
                  <span>{product.categoryName}</span>
                </div>
              )}
            </div>

            {/* Price and Actions Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-[#ff6b35]">
                  €{price.toFixed(2)}
                </span>
                {originalPrice && (
                  <>
                    <span className="text-sm text-gray-500 line-through">
                      €{originalPrice.toFixed(2)}
                    </span>
                    {discount > 0 && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded font-medium">
                        -{discount}%
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Rating */}
                {product.rating && (
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span>{product.rating}</span>
                  </div>
                )}

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={isInCart}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isInCart
                      ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                      : 'bg-[#ff6b35] text-white hover:bg-[#ff5720]'
                  }`}
                >
                  <ShoppingCart className="h-3 w-3" />
                  {isInCart ? 'U korpi' : 'Dodaj'}
                </button>
              </div>
            </div>

            {/* Subcategory */}
            {product.subcategory && (
              <div className="mt-2 text-xs text-gray-500">
                {product.subcategory}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Grid view (default)
  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 product-card group cursor-pointer"
      onClick={handleCardClick}
    >
      {/* Product Image */}
      <div className="relative overflow-hidden">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop';
          }}
        />
        
        {/* Discount Badge */}
        {discount && discount > 0 && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            -{discount}%
          </div>
        )}

        {/* Category Badge */}
        {product.categoryName && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium px-2 py-1 rounded flex items-center gap-1">
            <span>{product.categoryIcon}</span>
            <span className="hidden sm:inline">{product.categoryName}</span>
          </div>
        )}

        {/* Quick Actions Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          {product.url && (
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors mr-2"
              onClick={(e) => e.stopPropagation()}
              title="Pogledaj na AliExpress"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Product Title */}
        <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2 h-10 hover:text-[#ff6b35] transition-colors">
          {product.title}
        </h3>

        {/* Subcategory */}
        {product.subcategory && (
          <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
            <Tag className="h-3 w-3" />
            <span className="line-clamp-1">{product.subcategory}</span>
          </div>
        )}

        {/* Rating and Reviews */}
        <div className="flex items-center gap-2 mb-3">
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm text-gray-600">{product.rating}</span>
            </div>
          )}
          {product.reviews && (
            <span className="text-xs text-gray-500">
              ({product.reviews} recenzija)
            </span>
          )}
          {product.salesCount && product.salesCount > 0 && (
            <span className="text-xs text-green-600 font-medium">
              {product.salesCount} prodato
            </span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-[#ff6b35]">
              €{price.toFixed(2)}
            </span>
            {originalPrice && (
              <span className="text-sm text-gray-500 line-through">
                €{originalPrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Shipping Info */}
        {product.shipping && (
          <div className="text-xs text-green-600 mb-3 flex items-center gap-1">
            <Package className="h-3 w-3" />
            <span>{product.shipping}</span>
          </div>
        )}

        {/* Stock Info */}
        {product.stock !== undefined && (
          <div className="text-xs text-gray-500 mb-3">
            {product.stock > 0 ? (
              <span className="text-green-600">Na stanju: {product.stock}</span>
            ) : (
              <span className="text-red-600">Nema na stanju</span>
            )}
          </div>
        )}

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isInCart || (product.stock !== undefined && product.stock === 0)}
          className={`w-full py-2.5 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 add-to-cart-btn ${
            isInCart
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
              : product.stock === 0
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-[#ff6b35] text-white hover:bg-[#ff5720] hover:shadow-lg'
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          {isInCart ? 'U korpi' : product.stock === 0 ? 'Nema na stanju' : 'Dodaj u korpu'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;