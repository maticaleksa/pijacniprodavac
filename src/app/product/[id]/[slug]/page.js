// Updated: src/app/product/[id]/[[...slug]]/page.js
"use client"

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ShoppingCart, Star, ExternalLink, ArrowLeft, Share2, Truck, Shield, RotateCcw } from 'lucide-react';
import ImageWithFallback from '../../../../components/ImageWithFallback';
import AppLayout from '../../../../components/AppLayout';

export default function ProductPage() {
    const params = useParams();
    const router = useRouter();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [addedToCart, setAddedToCart] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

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

                const properSlug = data.product.title
                    .toLowerCase()
                    .replace(/[^a-z0-9\s-]/g, '')
                    .replace(/\s+/g, '-')
                    .replace(/-+/g, '-')
                    .replace(/^-+|-+$/g, '')
                    .substring(0, 60);

                const currentSlug = params.slug?.[0];
                const properUrl = `/product/${id}/${properSlug}`;

                if (currentSlug && currentSlug !== properSlug) {
                    router.replace(properUrl);
                    return;
                } else if (!currentSlug) {
                    router.replace(properUrl);
                    return;
                }

                document.title = `${data.product.title} - ${data.product.price} | DropShip Store`;

                const metaDescription = document.querySelector('meta[name="description"]');
                const descContent = `Buy ${data.product.title} for ${data.product.price}. ${data.product.description.substring(0, 140)}... Free shipping available.`;
                if (metaDescription) {
                    metaDescription.setAttribute('content', descContent);
                } else {
                    const meta = document.createElement('meta');
                    meta.name = 'description';
                    meta.content = descContent;
                    document.head.appendChild(meta);
                }

                const imgSrc = data.product.imageUrl || data.product.image || '';
                updateMetaTag('property', 'og:title', `${data.product.title} - ${data.product.price}`);
                updateMetaTag('property', 'og:description', data.product.description.substring(0, 160));
                updateMetaTag('property', 'og:image', imgSrc);
                updateMetaTag('property', 'og:url', window.location.href);
                updateMetaTag('property', 'og:type', 'product');

                updateMetaTag('name', 'twitter:card', 'summary_large_image');
                updateMetaTag('name', 'twitter:title', `${data.product.title} - ${data.product.price}`);
                updateMetaTag('name', 'twitter:description', data.product.description.substring(0, 160));
                updateMetaTag('name', 'twitter:image', imgSrc);

                const structuredData = {
                    "@context": "https://schema.org/",
                    "@type": "Product",
                    "name": data.product.title,
                    "image": [imgSrc],
                    "description": data.product.description,
                    "sku": data.product.productId || data.product.id,
                    "brand": {
                        "@type": "Brand",
                        "name": data.product.seller || "DropShip Store"
                    },
                    "offers": {
                        "@type": "Offer",
                        "price": String(data.product.price).replace(/[^\d.]/g, ''),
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
            router.push('/404');
        } finally {
            setLoading(false);
        }
    };

    const updateMetaTag = (attributeName, attributeValue, content) => {
        let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
        if (element) {
            element.setAttribute('content', content);
        } else {
            element = document.createElement('meta');
            element.setAttribute(attributeName, attributeValue);
            element.setAttribute('content', content);
            document.head.appendChild(element);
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
        if (product?.id) {
            window.open(`/r/${product.id}`, '_blank', 'noopener,noreferrer');
        } else {
            alert('Product URL not available. Please contact support.');
        }
    };

    const shareProduct = async () => {
        const shareData = {
            title: product.title,
            text: `Check out this product: ${product.title} for ${product.price}`,
            url: window.location.href,
        };

        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
            } catch {
                copyToClipboard();
            }
        } else {
            copyToClipboard();
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(window.location.href);
        alert('Product link copied to clipboard!');
    };

    const calculateDiscount = () => {
        if (!product.originalPrice) return null;
        const original = parseFloat(String(product.originalPrice).replace(/[^\d.]/g, ''));
        const current = parseFloat(String(product.price).replace(/[^\d.]/g, ''));
        if (original && current && original > current) {
            const discount = Math.round(((original - current) / original) * 100);
            return discount;
        }
        return null;
    };

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f8fafc'
            }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    border: '4px solid #e5e7eb',
                    borderTop: '4px solid #3b82f6',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
            </div>
        );
    }

    if (!product) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f8fafc'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <h1 style={{ fontSize: '48px', color: '#ef4444', margin: '0 0 16px 0' }}>404</h1>
                    <p style={{ fontSize: '18px', color: '#6b7280', margin: '0 0 24px 0' }}>Product not found</p>
                    <button
                        onClick={() => router.push('/')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            cursor: 'pointer'
                        }}
                    >
                        Back to Store
                    </button>
                </div>
            </div>
        );
    }

    const discount = calculateDiscount();
    const mainImage = product.imageUrl || product.image;

    return (
        <AppLayout>
            <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
                <div style={{
                    backgroundColor: 'white',
                    borderBottom: '1px solid #e5e7eb',
                    padding: '16px 0',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    <div style={{
                        maxWidth: '1200px',
                        margin: '0 auto',
                        padding: '0 16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px'
                    }}>
                        <button
                            onClick={() => router.back()}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 16px',
                                backgroundColor: '#f3f4f6',
                                border: 'none',
                                borderRadius: '6px',
                                color: '#374151',
                                cursor: 'pointer',
                                fontSize: '14px',
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                        >
                            <ArrowLeft style={{ height: '16px', width: '16px' }} />
                            Back
                        </button>

                        <div style={{ flex: 1 }}>
                            <h1 style={{
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#111827',
                                margin: 0,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}>
                                {product.title}
                            </h1>
                        </div>

                        <button
                            onClick={shareProduct}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 16px',
                                backgroundColor: '#f3f4f6',
                                border: 'none',
                                borderRadius: '6px',
                                color: '#374151',
                                cursor: 'pointer',
                                fontSize: '14px',
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                        >
                            <Share2 style={{ height: '16px', width: '16px' }} />
                            Share
                        </button>
                    </div>
                </div>

                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    padding: '32px 16px'
                }}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: typeof window !== 'undefined' && window.innerWidth > 768 ? '1fr 1fr' : '1fr',
                        gap: '48px',
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        padding: '32px',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                    }}>
                        <div>
                            <div style={{ position: 'relative' }}>
                                <ImageWithFallback
                                    src={mainImage}
                                    alt={product.title}
                                    containerStyle={{
                                        width: '100%',
                                        height: '500px',
                                        borderRadius: '12px',
                                        overflow: 'hidden',
                                        marginBottom: '16px'
                                    }}
                                />
                                {discount && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '16px',
                                        left: '16px',
                                        backgroundColor: '#ef4444',
                                        color: 'white',
                                        padding: '8px 12px',
                                        borderRadius: '20px',
                                        fontSize: '14px',
                                        fontWeight: '600'
                                    }}>
                                        -{discount}% OFF
                                    </div>
                                )}
                            </div>
                            <div style={{
                                display: 'flex',
                                gap: '12px',
                                justifyContent: 'center'
                            }}>
                                {[0, 1, 2, 3].map(i => (
                                    <div
                                        key={i}
                                        onClick={() => setSelectedImageIndex(i)}
                                        style={{
                                            width: '60px',
                                            height: '60px',
                                            backgroundColor: '#f3f4f6',
                                            borderRadius: '8px',
                                            backgroundImage: `url(${mainImage})`,
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            opacity: i === selectedImageIndex ? 1 : 0.6,
                                            cursor: 'pointer',
                                            border: i === selectedImageIndex ? '2px solid #3b82f6' : '2px solid transparent',
                                            transition: 'all 0.2s ease'
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            <h1 style={{
                                fontSize: '28px',
                                fontWeight: '700',
                                color: '#111827',
                                marginBottom: '16px',
                                lineHeight: '1.3'
                            }}>
                                {product.title}
                            </h1>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                marginBottom: '24px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <Star
                                            key={i}
                                            style={{
                                                height: '18px',
                                                width: '18px',
                                                color: '#fbbf24',
                                                fill: i <= parseFloat(product.rating) ? '#fbbf24' : 'none'
                                            }}
                                        />
                                    ))}
                                </div>
                                <span style={{ fontSize: '16px', color: '#6b7280', fontWeight: '500' }}>
                                    {product.rating} ({product.reviews} reviews)
                                </span>
                            </div>

                            <div style={{ marginBottom: '32px' }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    marginBottom: '8px'
                                }}>
                                    <span style={{
                                        fontSize: '36px',
                                        fontWeight: '700',
                                        color: '#059669'
                                    }}>
                                        {product.price}
                                    </span>
                                    {product.originalPrice && (
                                        <span style={{
                                            fontSize: '24px',
                                            color: '#9ca3af',
                                            textDecoration: 'line-through'
                                        }}>
                                            {product.originalPrice}
                                        </span>
                                    )}
                                </div>

                                <div style={{
                                    display: 'flex',
                                    gap: '16px',
                                    flexWrap: 'wrap',
                                    fontSize: '14px',
                                    color: '#059669'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Truck style={{ height: '16px', width: '16px' }} />
                                        <span>Free Shipping</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Shield style={{ height: '16px', width: '16px' }} />
                                        <span>Buyer Protection</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <RotateCcw style={{ height: '16px', width: '16px' }} />
                                        <span>15-Day Returns</span>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: '32px' }}>
                                <label style={{
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    color: '#374151',
                                    display: 'block',
                                    marginBottom: '8px'
                                }}>
                                    Quantity:
                                </label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '8px',
                                            backgroundColor: '#f3f4f6',
                                            border: 'none',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            fontSize: '18px',
                                            fontWeight: 'bold',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                                    >
                                        -
                                    </button>
                                    <span style={{
                                        fontSize: '18px',
                                        fontWeight: '600',
                                        minWidth: '40px',
                                        textAlign: 'center'
                                    }}>
                                        {quantity}
                                    </span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '8px',
                                            backgroundColor: '#f3f4f6',
                                            border: 'none',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            fontSize: '18px',
                                            fontWeight: 'bold',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                                marginBottom: '32px'
                            }}>
                                <button
                                    onClick={handleBuyNow}
                                    style={{
                                        width: '100%',
                                        padding: '16px 32px',
                                        backgroundColor: '#ff5722',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontSize: '18px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#e64a19';
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = '#ff5722';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                    }}
                                >
                                    <ExternalLink style={{ height: '20px', width: '20px' }} />
                                    Buy Now
                                </button>

                                <button
                                    onClick={addToCart}
                                    style={{
                                        width: '100%',
                                        padding: '16px 32px',
                                        backgroundColor: addedToCart ? '#059669' : '#3b82f6',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontSize: '18px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!addedToCart) {
                                            e.currentTarget.style.backgroundColor = '#2563eb';
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!addedToCart) {
                                            e.currentTarget.style.backgroundColor = '#3b82f6';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                        }
                                    }}
                                >
                                    <ShoppingCart style={{ height: '20px', width: '20px' }} />
                                    {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
                                </button>
                            </div>

                            <div style={{
                                backgroundColor: '#f9fafb',
                                padding: '20px',
                                borderRadius: '8px',
                                marginBottom: '24px'
                            }}>
                                <h3 style={{
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    color: '#374151',
                                    marginBottom: '12px'
                                }}>
                                    Product Information
                                </h3>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                    gap: '8px',
                                    fontSize: '14px'
                                }}>
                                    <div><strong>Seller:</strong> {product.seller || 'DropShip Store'}</div>
                                    <div><strong>Shipping:</strong> {product.shipping || 'Free shipping'}</div>
                                    <div><strong>Rating:</strong> {product.rating}/5</div>
                                    <div><strong>Reviews:</strong> {product.reviews}</div>
                                    <div><strong>SKU:</strong> {product.productId || product.id}</div>
                                    <div><strong>Stock:</strong> <span style={{ color: '#059669' }}>In Stock</span></div>
                                </div>
                            </div>

                            <div>
                                <h3 style={{
                                    fontSize: '18px',
                                    fontWeight: '600',
                                    color: '#374151',
                                    marginBottom: '12px'
                                }}>
                                    Description
                                </h3>
                                <p style={{
                                    fontSize: '16px',
                                    color: '#6b7280',
                                    lineHeight: '1.6',
                                    margin: 0
                                }}>
                                    {product.description}
                                </p>
                            </div>

                            <div style={{
                                marginTop: '24px',
                                padding: '16px',
                                backgroundColor: '#ecfdf5',
                                borderRadius: '8px',
                                border: '1px solid #10b981'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    marginBottom: '8px'
                                }}>
                                    <Shield style={{ height: '20px', width: '20px', color: '#10b981' }} />
                                    <h4 style={{
                                        fontSize: '16px',
                                        fontWeight: '600',
                                        color: '#065f46',
                                        margin: 0
                                    }}>
                                        Safe and Secure Shopping
                                    </h4>
                                </div>
                                <ul style={{
                                    fontSize: '14px',
                                    color: '#065f46',
                                    margin: 0,
                                    paddingLeft: '20px'
                                }}>
                                    <li>Secure payment processing</li>
                                    <li>Buyer protection guarantee</li>
                                    <li>Fast and reliable shipping</li>
                                    <li>24/7 customer support</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
