// Updated: src/app/product/[id]/page.js - Styled like Chewy
"use client"

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ShoppingCart, Star, ExternalLink, ArrowLeft, Share2, Heart, Shield, RotateCcw } from 'lucide-react';
import ImageWithFallback from '../../../components/ImageWithFallback';

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchProduct(params.id);
    }
  }, [params.id]);

  const fetchProduct = async (id) => {
    try {
      const response = await fetch(`/api/products/${id}`);
      const data = await response.json();
      
      if (data.success) {
        setProduct(data.product);
        document.title = `${data.product.title} - DropShip Store`;
      } else {
        router.push('/404');
      }
    } catch (error) {
      console.error('Failed to fetch product:', error);
      router.push('/404');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    const existingCart = JSON.parse(localStorage.getItem('customer_cart') || '[]');
    const existingItem = existingCart.find(item => item.id === product.id);
    
    let updatedCart;
    if (existingItem) {
      updatedCart = existingCart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      updatedCart = [...existingCart, { ...product, quantity }];
    }
    
    localStorage.setItem('customer_cart', JSON.stringify(updatedCart));
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (product.url) {
      window.open(product.url, '_blank', 'noopener,noreferrer');
    } else {
      alert('Product URL not available.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0055a6] border-t-transparent"></div>
      </div>
    );
  }

  if (!product) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500 bg-[#f5f6fa]">Product not found</div>;
  }

  return (
    <div className="min-h-screen bg-[#f5f6fa]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-[#0055a6] hover:text-[#004080] mb-6 font-medium"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Products
        </button>

        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Image */}
            <div>
              <ImageWithFallback
                src={product.image}
                alt={product.title}
                containerStyle={{
                  height: '500px',
                  borderRadius: '16px',
                  border: '1px solid #e5e7eb'
                }}
              />
            </div>

            {/* Info */}
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <h1 className="text-3xl font-bold text-gray-900 flex-1 pr-4">
                  {product.title}
                </h1>
                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100">
                    <Heart className="h-6 w-6" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-[#0055a6] rounded-full hover:bg-gray-100">
                    <Share2 className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-4xl font-bold text-[#ff6b35]">{product.price}</span>
                {product.originalPrice && (
                  <span className="text-2xl text-gray-400 line-through">{product.originalPrice}</span>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                  <span className="ml-1 font-semibold">{product.rating}</span>
                </div>
                <span className="text-gray-600">({product.reviews} reviews)</span>
              </div>

              <div className="bg-[#e6f0fa] p-4 rounded-lg">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#0055a6] font-medium">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    <span>Buyer Protection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4" />
                    <span>15-Day Returns</span>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-base font-semibold text-gray-700 mb-2">Quantity:</label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-lg font-bold"
                  >
                    -
                  </button>
                  <span className="text-lg font-semibold min-w-[40px] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={addToCart}
                  disabled={addedToCart}
                  className={`flex-1 py-4 px-6 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-all ${
                    addedToCart
                      ? 'bg-green-500 text-white'
                      : 'bg-[#0055a6] hover:bg-[#004080] text-white'
                  }`}
                >
                  <ShoppingCart className="h-5 w-5" />
                  {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
                </button>

                <button
                  onClick={handleBuyNow}
                  className="flex-1 bg-[#ff6b35] hover:bg-[#ff5720] text-white py-4 px-6 rounded-xl font-semibold text-base flex items-center justify-center gap-2"
                >
                  <ExternalLink className="h-5 w-5" />
                  Buy Now
                </button>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                <div><strong className="text-gray-700">Seller:</strong> {product.seller}</div>
                <div><strong className="text-gray-700">Shipping:</strong> {product.shipping}</div>
                <div><strong className="text-gray-700">Product ID:</strong> {product.productId}</div>
              </div>
            </div>
          </div>

          <div className="px-8 pb-8">
            <div className="border-t pt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
