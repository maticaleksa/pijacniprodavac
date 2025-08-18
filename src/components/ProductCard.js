// Updated: src/components/ProductCard.js - Converted to Tailwind CSS
"use client"

import React from 'react';
import { ShoppingCart, Star, Eye, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ImageWithFallback from './ImageWithFallback';

const ProductCard = ({ product, onAddToCart }) => {
  const router = useRouter();

  const handleBuyNow = (e) => {
    e.stopPropagation(); // Prevent navigation to product page
    if (product.url) {
      console.log('🚀 Opening AliExpress URL:', product.url);
      window.open(product.url, '_blank', 'noopener,noreferrer');
    } else {
      console.error('❌ No product URL available');
      alert('Product URL not available. Please contact support.');
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation(); // Prevent navigation to product page
    onAddToCart(product);
  };

  const handleCardClick = () => {
    // Navigate to individual product page
    router.push(`/product/${product.id}`);
  };

  const createProductUrl = () => {
    // Create SEO-friendly URL slug from product title
    const slug = product.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim('-'); // Remove leading/trailing hyphens
    
    return `/product/${product.id}/${slug}`;
  };

  return (
    <div 
      onClick={handleCardClick}
      className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden transition-all duration-300 cursor-pointer h-fit hover:-translate-y-1 hover:shadow-xl"
    >
      {/* Image Section */}
      <div className="relative">
        <ImageWithFallback
          src={product.image}
          alt={product.title}
          containerStyle={{
            position: 'relative',
            height: '180px'
          }}
        />
        
        {/* View Details Badge */}
        <div className="absolute top-2 right-2 px-2 py-1 bg-blue-600/90 rounded-xl text-xs text-white font-medium flex items-center gap-1">
          <Eye className="h-3 w-3" />
          View
        </div>
      </div>
      
      {/* Content Section */}
      <div className="p-4">
        {/* Title - CONVERTED TO TAILWIND */}
        <h3 className="text-[15px] font-semibold text-gray-900 mb-2 h-10 overflow-hidden line-clamp-2 leading-[1.3]">
          {product.title}
        </h3>
        
        {/* Rating and Reviews - CONVERTED TO TAILWIND */}
        <div className="flex items-center gap-1.5 mb-2">
          <div className="flex items-center">
            <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
            <span className="text-[13px] text-gray-600 ml-0.5 font-medium">{product.rating}</span>
          </div>
          <span className="text-[12px] text-gray-500">({product.reviews})</span>
        </div>
        
        {/* Price Section - CONVERTED TO TAILWIND */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg font-bold text-green-600">{product.price}</span>
          {product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">{product.originalPrice}</span>
          )}
        </div>
        
        {/* Action Buttons - CONVERTED TO TAILWIND */}
        <div className="space-y-2">
          {/* Buy Now Button - Primary */}
          <button
            onClick={handleBuyNow}
            className="w-full bg-orange-600 hover:bg-orange-700 hover:-translate-y-0.5 text-white py-2.5 px-3.5 rounded-md border-none text-sm font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Buy Now</span>
          </button>

          {/* Add to Cart Button - Secondary */}
          <button
            onClick={handleAddToCart}
            className="w-full bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white py-2.5 px-3.5 rounded-md border-none text-sm font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;