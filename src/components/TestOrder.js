// src/components/TestOrder.js
"use client"

import React, { useState } from 'react';
import { TestTube, ShoppingCart } from 'lucide-react';

const TestOrder = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const createTestOrder = async () => {
    setLoading(true);
    setResult(null);

    try {
      const testOrderData = {
        customerName: 'John Test Customer',
        customerEmail: 'test@customer.com',
        customerPhone: '+381 60 123 4567',
        customerAddress: 'Test Street 123\n11000 Belgrade, Serbia',
        paymentMethod: 'test_payment',
        totalAmount: 29.99,
        triggerWebhook: true, // This will trigger the automation
        paymentId: 'test_payment_' + Date.now(),
        items: [
          {
            productId: '1005004043442825', // Example AliExpress product ID
            title: 'Test Wireless Earbuds',
            price: '€29.99',
            image: 'https://via.placeholder.com/150',
            quantity: 1
          }
        ]
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testOrderData),
      });

      const data = await response.json();

      if (data.success) {
        setResult({
          type: 'success',
          message: 'Test order created and automation triggered!',
          orderId: data.order.id
        });
      } else {
        setResult({
          type: 'error',
          message: 'Failed to create test order: ' + data.error
        });
      }
    } catch (error) {
      console.error('Test order error:', error);
      setResult({
        type: 'error',
        message: 'Failed to create test order: ' + error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center gap-3 mb-6">
          <TestTube className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Test Order Automation</h2>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-blue-900 mb-2">What this test does:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Creates a fake paid order</li>
            <li>• Triggers the automation webhook</li>
            <li>• Logs detailed order info to console</li>
            <li>• Sends Slack notification (if configured)</li>
            <li>• Shows you the order in the admin panel</li>
          </ul>
        </div>

        {result && (
          <div className={`border rounded-lg p-4 mb-6 ${
            result.type === 'success' 
              ? 'bg-green-50 border-green-200 text-green-800' 
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <p className="font-medium">{result.message}</p>
            {result.orderId && (
              <p className="text-sm mt-2">
                Order ID: #{result.orderId} - Check the Orders tab and console!
              </p>
            )}
          </div>
        )}

        <button
          onClick={createTestOrder}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
            loading
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Creating Test Order...
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Create Test Order & Trigger Automation
            </>
          )}
        </button>

        <div className="mt-6 text-sm text-gray-600">
          <h4 className="font-medium mb-2">Expected behavior:</h4>
          <ol className="list-decimal list-inside space-y-1">
            <li>Test order appears in Orders tab with "paid" status</li>
            <li>Detailed order info appears in browser console</li>
            <li>Slack notification sent (if webhook configured)</li>
            <li>You can test adding tracking numbers</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default TestOrder;