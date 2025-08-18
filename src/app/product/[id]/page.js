// Create: src/app/product/[id]/page.js - Converted to Tailwind CSS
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
        
        // Update page title for SEO
        document.title = `${data.product.title} - Your Dropship Store`;
        
        // Update meta description
        const metaDescription = document.querySelector('meta[name="description"]');
        if (metaDescription) {
          metaDescription.setAttribute('content', 
            `${data.product.title} - ${data.product.price}. ${data.product.description.substring(0, 150)}...`
          );
        }

        // Add structured data for SEO
        const structuredData = {
          "@context": "https://schema.org/",
          "@type": "Product",
          "name": data.product.title,
          "image": data.product.image,
          "description": data.product.description,
          "offers": {
            "@type": "Offer",
            "price": parseFloat(data.product.price.replace(/[^\d.]/g, '')),
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock",
            "url": window.location.href,
            "seller": {
              "@type": "Organization",
              "name": data.product.seller || "DropShip Store"
            }
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": data.product.rating,
            "reviewCount": data.product.reviews,
            "bestRating": "5",
            "worstRating": "1"
          }
        };

        // Add structured data to head
        let existingScript = document.getElementById('product-structured-data');
        if (existingScript) {
          existingScript.remove();
        }
        
        const script = document.createElement('script');
        script.id = 'product-structured-data';
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(structuredData);
        document.head.appendChild(script);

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
    // Get existing cart
    const existingCart = JSON.parse(localStorage.getItem('customer_cart') || '[]');
    
    // Check if product already in cart
    const existingItem = existingCart.find(item => item.id === product.id);
    
    let updatedCart;
    if (existingItem) {
      // Update quantity
      updatedCart = existingCart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      // Add new item
      updatedCart = [...existingCart, { ...product, quantity }];
    }
    
    // Save to localStorage
    localStorage.setItem('customer_cart', JSON.stringify(updatedCart));
    
    // Show success feedback
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
    
    console.log('Added to cart:', { ...product, quantity });
  };

  const handleBuyNow = () => {
    if (product.url) {
      console.log('🚀 Opening AliExpress URL:', product.url);
      window.open(product.url, '_blank', 'noopener,noreferrer');
    } else {
      console.error('❌ No product URL available');
      alert('Product URL not available. Please contact support.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!product) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Product not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back Navigation */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Products
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Image Section */}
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

            {/* Product Info Section */}
            <div className="space-y-6">
              {/* Title and Actions */}
              <div className="flex justify-between items-start">
                <h1 className="text-3xl font-bold text-gray-900 flex-1 pr-4">
                  {product.title}
                </h1>
                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100 transition-colors">
                    <Heart className="h-6 w-6" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-blue-500 rounded-full hover:bg-gray-100 transition-colors">
                    <Share2 className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4">
                <span className="text-4xl font-bold text-green-600">{product.price}</span>
                {product.originalPrice && (
                  <span className="text-2xl text-gray-400 line-through">{product.originalPrice}</span>
                )}
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                  <span className="ml-1 font-semibold">{product.rating}</span>
                </div>
                <span className="text-gray-600">({product.reviews} reviews)</span>
              </div>

              {/* Benefits */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-blue-700">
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

              {/* Quantity Selector - CONVERTED TO TAILWIND */}
              <div className="mb-8">
                <label className="block text-base font-semibold text-gray-700 mb-2">
                  Quantity:
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 border-none flex items-center justify-center cursor-pointer text-lg font-bold transition-colors duration-200"
                  >
                    -
                  </button>
                  <span className="text-lg font-semibold min-w-[40px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 border-none flex items-center justify-center cursor-pointer text-lg font-bold transition-colors duration-200"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons - CONVERTED TO TAILWIND */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={addToCart}
                  disabled={addedToCart}
                  className={`flex-1 py-4 px-6 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-all duration-200 ${
                    addedToCart
                      ? 'bg-green-500 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <ShoppingCart className="h-5 w-5" />
                  {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
                </button>

                <button
                  onClick={handleBuyNow}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-colors duration-200"
                >
                  <ExternalLink className="h-5 w-5" />
                  Buy Now
                </button>
              </div>

              {/* Product Details */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                <div><strong className="text-gray-700">Seller:</strong> {product.seller}</div>
                <div><strong className="text-gray-700">Shipping:</strong> {product.shipping}</div>
                <div><strong className="text-gray-700">Product ID:</strong> {product.productId}</div>
              </div>
            </div>
          </div>

          {/* Description Section */}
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