// Updated: src/components/ProductCard.js - No supplier mentions
"use client"

import React from 'react';
import { ShoppingCart, Star, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ImageWithFallback from './ImageWithFallback';

const ProductCard = ({ product, onAddToCart }) => {
  const router = useRouter();

  const handleBuyNow = (e) => {
    e.stopPropagation();
    if (product?.id) {
      window.open(`/r/${product.id}`, '_blank', 'noopener,noreferrer');
    } else {
      alert('Product not available.');
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    onAddToCart(product);
  };

  const handleCardClick = () => {
    router.push(`/product/${product.id}`);
  };

  const rating = Number(product?.rating ?? 0) || 0;
  const reviews = Number(product?.reviews ?? 0) || 0;

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 cursor-pointer h-fit hover:shadow-lg hover:border-[#ff6b35]/50"
    >
      <div className="relative bg-[#f5f6fa]">
        <ImageWithFallback
          src={product.imageUrl || product.image}
          alt={product.title || 'Product'}
          containerStyle={{ position: 'relative', height: '200px' }}
        />
      </div>

      <div className="p-4">
        <h3 className="text-[15px] font-semibold text-gray-900 mb-2 h-10 overflow-hidden line-clamp-2 leading-[1.3]">
          {product.title}
        </h3>

        <div className="flex items-center gap-1.5 mb-2">
          <div className="flex items-center">
            <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
            <span className="text-[13px] text-gray-700 ml-0.5 font-medium">
              {rating.toFixed(1)}
            </span>
          </div>
          <span className="text-[12px] text-gray-500">({reviews})</span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg font-bold text-[#ff6b35]">{product.price}</span>
          {!!product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">{product.originalPrice}</span>
          )}
        </div>

        <div className="space-y-2">
          <button
            onClick={handleBuyNow}
            className="w-full bg-[#ff6b35] hover:bg-[#ff5720] hover:-translate-y-0.5 text-white py-2.5 px-3.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Buy Now</span>
          </button>

          <button
            onClick={handleAddToCart}
            className="w-full bg-[#0055a6] hover:bg-[#004080] hover:-translate-y-0.5 text-white py-2.5 px-3.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm"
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
