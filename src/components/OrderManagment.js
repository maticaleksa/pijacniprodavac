"use client"

import React, { useState, useEffect } from 'react';
import { Package, Truck, CheckCircle, Clock, CreditCard, ExternalLink, Copy, Eye, X } from 'lucide-react';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderDetails, setOrderDetails] = useState(null);
    const [trackingData, setTrackingData] = useState({
        trackingNumber: '',
        carrier: '',
        notes: ''
    });

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await fetch('/api/orders');
            const data = await response.json();

            if (data.success) {
                setOrders(data.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
            }
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrderDetails = async (orderId) => {
        console.log('🔍 Buy Items clicked for order:', orderId);

        try {
            console.log('📡 Making request to:', `/api/orders/${orderId}/details`);

            const response = await fetch(`/api/orders/${orderId}/details`);
            console.log('📊 Response status:', response.status);
            console.log('📊 Response ok:', response.ok);

            const data = await response.json();
            console.log('📋 Response data:', data);

            if (data.success) {
                console.log('✅ Setting order details:', data);
                setOrderDetails(data);
                console.log('✅ Order details state should be set now');
            } else {
                console.error('❌ API returned error:', data.error);
                alert('Failed to load order details: ' + data.error);
            }
        } catch (error) {
            console.error('❌ Fetch error:', error);
            alert('Network error: ' + error.message);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'payment_pending':
                return <Clock className="h-4 w-4 text-yellow-500" />;
            case 'paid':
                return <CreditCard className="h-4 w-4 text-green-500" />;
            case 'shipped':
                return <Truck className="h-4 w-4 text-blue-500" />;
            case 'delivered':
                return <CheckCircle className="h-4 w-4 text-green-600" />;
            default:
                return <Package className="h-4 w-4 text-gray-500" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'payment_pending':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'paid':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'shipped':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'delivered':
                return 'bg-green-100 text-green-800 border-green-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
    };

    const addTracking = async (orderId) => {
        if (!trackingData.trackingNumber || !trackingData.carrier) {
            alert('Please enter tracking number and carrier');
            return;
        }

        try {
            const response = await fetch(`/api/orders/${orderId}/tracking`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(trackingData),
            });

            const data = await response.json();

            if (data.success) {
                alert('Tracking added successfully!');
                setSelectedOrder(null);
                setTrackingData({ trackingNumber: '', carrier: '', notes: '' });
                fetchOrders(); // Refresh orders
            } else {
                alert('Failed to add tracking');
            }
        } catch (error) {
            console.error('Error adding tracking:', error);
            alert('Failed to add tracking');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white shadow-sm border rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                        <Package className="h-6 w-6" />
                        Order Management
                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                            {orders.length} orders
                        </span>
                    </h2>
                </div>

                {orders.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No orders yet</h3>
                        <p className="mt-1 text-sm text-gray-500">Orders will appear here when customers make purchases.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Order
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Customer
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">#{order.id}</div>
                                            {order.notes && order.notes.includes('Tracking:') && (
                                                <div className="text-xs text-gray-500">
                                                    {order.notes.split('Tracking: ')[1]?.split('(')[0]}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{order.customerName}</div>
                                            <div className="text-xs text-gray-500">{order.customerEmail}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                €{order.totalAmount.toFixed(2)}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                ~€{(order.totalAmount * 0.5).toFixed(2)} profit
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                                                {getStatusIcon(order.status)}
                                                {order.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                            {order.status === 'paid' && (
                                                <>
                                                    <button
                                                        onClick={() => fetchOrderDetails(order.id)}
                                                        className="inline-flex items-center gap-1 px-3 py-1 bg-orange-500 text-white rounded text-xs hover:bg-orange-600"
                                                    >
                                                        <ExternalLink className="h-3 w-3" />
                                                        Buy Items
                                                    </button>
                                                    <button
                                                        onClick={() => setSelectedOrder(order)}
                                                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                                                    >
                                                        <Truck className="h-3 w-3" />
                                                        Add Tracking
                                                    </button>
                                                </>
                                            )}
                                            <button
                                                onClick={() => {
                                                    alert(`
Order #${order.id} Details:

👤 Customer: ${order.customerName}
📧 Email: ${order.customerEmail}
📱 Phone: ${order.customerPhone || 'Not provided'}
📍 Address: ${order.customerAddress}

💰 Amount: €${order.totalAmount.toFixed(2)}
💳 Payment: ${order.paymentMethod}
📊 Status: ${order.status}

📝 Notes: ${order.notes || 'None'}
📅 Created: ${new Date(order.createdAt).toLocaleString()}
                          `);
                                                }}
                                                className="text-indigo-600 hover:text-indigo-900 text-xs"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {console.log('🎭 Rendering component, orderDetails:', orderDetails)}
            {/* Order Details Modal (for buying items) */}
            {orderDetails && (
                <>
                    {console.log('🎭 RENDERING MODAL WITH orderDetails.items:', orderDetails.items)}
                    <div
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            zIndex: 99999,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        onClick={() => setOrderDetails(null)}
                    >
                        <div
                            style={{
                                backgroundColor: 'white',
                                padding: '30px',
                                borderRadius: '10px',
                                maxWidth: '800px',
                                width: '90%',
                                maxHeight: '80vh',
                                overflow: 'auto',
                                position: 'relative'
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h2 style={{ margin: 0, fontSize: '24px', color: '#333' }}>
                                    🛒 Purchase Items for Order #{orderDetails.order?.id}
                                </h2>
                                <button
                                    onClick={() => setOrderDetails(null)}
                                    style={{
                                        background: '#f0f0f0',
                                        border: 'none',
                                        borderRadius: '50%',
                                        width: '40px',
                                        height: '40px',
                                        fontSize: '20px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    ×
                                </button>
                            </div>

                            {/* Customer Info */}
                            <div style={{
                                backgroundColor: '#e3f2fd',
                                padding: '20px',
                                borderRadius: '8px',
                                marginBottom: '20px',
                                border: '2px solid #2196f3'
                            }}>
                                <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>👤 Customer Information</h3>
                                <div style={{ lineHeight: '1.6' }}>
                                    <p><strong>Name:</strong> {orderDetails.order?.customerName}</p>
                                    <p><strong>Email:</strong> {orderDetails.order?.customerEmail}</p>
                                    <p><strong>Phone:</strong> {orderDetails.order?.customerPhone || 'Not provided'}</p>
                                    <p><strong>Address:</strong> {orderDetails.order?.customerAddress}</p>
                                </div>

                                <button
                                    onClick={() => {
                                        const customerInfo = `Name: ${orderDetails.order?.customerName}
Email: ${orderDetails.order?.customerEmail}
Phone: ${orderDetails.order?.customerPhone || 'Not provided'}
Address: ${orderDetails.order?.customerAddress}

Note: This is dropshipping. No invoices or promotions please.`;

                                        navigator.clipboard.writeText(customerInfo);
                                        alert('Customer info copied to clipboard!');
                                    }}
                                    style={{
                                        marginTop: '10px',
                                        padding: '8px 16px',
                                        backgroundColor: '#2196f3',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    📋 Copy Customer Info
                                </button>
                            </div>

                            {/* Items */}
                            <div>
                                <h3 style={{ color: '#333', marginBottom: '15px' }}>🛒 Items to Purchase:</h3>

                                {orderDetails.items && orderDetails.items.length > 0 ? (
                                    orderDetails.items.map((item, index) => {
                                        // Debug logging for each item
                                        console.log('🔍 Item debug:', {
                                            index,
                                            title: item.productTitle,
                                            originalUrl: item.originalUrl,
                                            hasOriginalUrl: !!item.originalUrl,
                                            originalUrlType: typeof item.originalUrl,
                                            allItemKeys: Object.keys(item)
                                        });

                                        return (
                                            <div key={index} style={{
                                                border: '2px solid #ff9800',
                                                borderRadius: '8px',
                                                padding: '20px',
                                                marginBottom: '15px',
                                                backgroundColor: '#fff3e0'
                                            }}>
                                                <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
                                                    <img
                                                        src={item.productImage || 'https://via.placeholder.com/100'}
                                                        alt={item.productTitle}
                                                        style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }}
                                                    />

                                                    <div style={{ flex: 1 }}>
                                                        <h4 style={{ margin: '0 0 10px 0', color: '#333' }}>{item.productTitle}</h4>
                                                        <p style={{ margin: '5px 0', color: '#666' }}>Quantity: {item.quantity}</p>
                                                        <p style={{ margin: '5px 0', color: '#666' }}>Customer Price: {item.productPrice}</p>

                                                        {/* FIXED BUTTON SECTION */}
                                                        <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                                                            <button
                                                                onClick={() => {
                                                                    console.log('🚀 Button clicked! originalUrl:', item.originalUrl);
                                                                    
                                                                    if (item.originalUrl && item.originalUrl.trim() !== '') {
                                                                        console.log('✅ Opening stored AliExpress URL:', item.originalUrl);
                                                                        window.open(item.originalUrl, '_blank', 'noopener,noreferrer');
                                                                    } else {
                                                                        // Fallback to search if no URL stored
                                                                        console.log('⚠️ No stored URL, falling back to search');
                                                                        const searchTerm = encodeURIComponent(item.productTitle);
                                                                        const aliexpressUrl = `https://www.aliexpress.com/w/wholesale-${searchTerm}.html`;
                                                                        window.open(aliexpressUrl, '_blank');
                                                                    }
                                                                }}
                                                                style={{
                                                                    padding: '8px 16px',
                                                                    backgroundColor: (item.originalUrl && item.originalUrl.trim() !== '') ? '#ff5722' : '#9e9e9e',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '4px',
                                                                    cursor: 'pointer',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '6px'
                                                                }}
                                                            >
                                                                {(item.originalUrl && item.originalUrl.trim() !== '') ? (
                                                                    <>
                                                                        🛒 <span>Buy Original</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        🔍 <span>Search AliExpress</span>
                                                                    </>
                                                                )}
                                                            </button>

                                                            <button
                                                                onClick={() => {
                                                                    const itemInfo = `${item.productTitle} - Quantity: ${item.quantity}`;
                                                                    navigator.clipboard.writeText(itemInfo);
                                                                    alert('Item info copied!');
                                                                }}
                                                                style={{
                                                                    padding: '8px 16px',
                                                                    backgroundColor: '#607d8b',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '4px',
                                                                    cursor: 'pointer'
                                                                }}
                                                            >
                                                                📋 Copy Item
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                                        <p>No items found for this order.</p>
                                    </div>
                                )}
                            </div>

                            {/* Updated Instructions */}
                            <div style={{
                                backgroundColor: '#fff9c4',
                                border: '2px solid #fbc02d',
                                borderRadius: '8px',
                                padding: '20px',
                                marginTop: '20px'
                            }}>
                                <h4 style={{ margin: '0 0 15px 0', color: '#f57f17' }}>📋 Purchase Instructions:</h4>
                                <ol style={{ color: '#f57f17', lineHeight: '1.6' }}>
                                    <li><strong>Click "Buy Original"</strong> to open the exact AliExpress product</li>
                                    <li>If "Search AliExpress" shows instead, the original URL isn't stored - find similar product</li>
                                    <li>Use the customer information above for shipping</li>
                                    <li>Add note: "This is dropshipping. No invoices please."</li>
                                    <li>Choose fastest shipping option available</li>
                                    <li>Save tracking numbers and add them using "Add Tracking"</li>
                                </ol>
                                
                                <div style={{ 
                                    marginTop: '15px', 
                                    padding: '10px', 
                                    backgroundColor: '#e8f5e8', 
                                    borderRadius: '4px',
                                    border: '1px solid #4caf50'
                                }}>
                                    <p style={{ margin: 0, fontSize: '14px', color: '#2e7d32' }}>
                                        ✅ <strong>Pro Tip:</strong> Orange "Buy Original" buttons open the exact scraped product. 
                                        Gray "Search" buttons mean we'll search for similar items.
                                    </p>
                                </div>
                            </div>

                            {/* Close Button */}
                            <div style={{ textAlign: 'center', marginTop: '20px' }}>
                                <button
                                    onClick={() => setOrderDetails(null)}
                                    style={{
                                        padding: '12px 30px',
                                        backgroundColor: '#424242',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '16px'
                                    }}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Add Tracking Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">
                            📦 Add Tracking for Order #{selectedOrder.id}
                        </h3>

                        <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
                            <p className="text-sm text-blue-800">
                                <strong>Customer:</strong> {selectedOrder.customerName}<br />
                                <strong>Amount:</strong> €{selectedOrder.totalAmount.toFixed(2)}
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tracking Number *
                                </label>
                                <input
                                    type="text"
                                    value={trackingData.trackingNumber}
                                    onChange={(e) => setTrackingData({ ...trackingData, trackingNumber: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter tracking number"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Carrier *
                                </label>
                                <select
                                    value={trackingData.carrier}
                                    onChange={(e) => setTrackingData({ ...trackingData, carrier: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select carrier</option>
                                    <option value="AliExpress Standard Shipping">AliExpress Standard</option>
                                    <option value="ePacket">ePacket</option>
                                    <option value="China Post">China Post</option>
                                    <option value="DHL">DHL</option>
                                    <option value="FedEx">FedEx</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Notes
                                </label>
                                <textarea
                                    value={trackingData.notes}
                                    onChange={(e) => setTrackingData({ ...trackingData, notes: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows="3"
                                    placeholder="Optional notes..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3 mt-6">
                            <button
                                onClick={() => {
                                    setSelectedOrder(null);
                                    setTrackingData({ trackingNumber: '', carrier: '', notes: '' });
                                }}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => addTracking(selectedOrder.id)}
                                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                            >
                                Add Tracking
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderManagement;