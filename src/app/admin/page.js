"use client"

import React, { useState } from 'react';
import { Package, ShoppingCart, TestTube, TrendingUp, Trash2 } from 'lucide-react';
import OrderManagement from '../../components/OrderManagment';
import ClearDataComponent from '../../components/ClearDataComponent';

// Simple test component
const TestOrder = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const createTestOrder = async () => {
    setLoading(true);
    
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: 'Test Customer',
          customerEmail: 'test@example.com',
          customerPhone: '+381 60 123 4567',
          customerAddress: 'Test Address 123\nBelgrade, Serbia',
          totalAmount: 25.99,
          paymentMethod: 'test',
          triggerWebhook: true,
          paymentId: 'test_' + Date.now(),
          items: [{
            productId: 'test123',
            title: 'Test Wireless Earbuds',
            price: '€25.99',
            image: 'https://via.placeholder.com/150',
            quantity: 1
          }]
        }),
      });

      const data = await response.json();
      setResult(data.success ? 'Success! Check the Orders tab and console logs.' : 'Error: ' + data.error);
    } catch (error) {
      setResult('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <TestTube className="h-5 w-5" />
        Test Order System
      </h2>
      
      {result && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
          {result}
        </div>
      )}
      
      <button
        onClick={createTestOrder}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            Creating...
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" />
            Create Test Order
          </>
        )}
      </button>
      
      <div className="text-sm text-gray-600 mt-4 space-y-2">
        <p><strong>What this does:</strong></p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>Creates fake paid order</li>
          <li>Triggers automation webhook</li>
          <li>Shows detailed logs in console</li>
          <li>Order appears in Orders tab</li>
        </ul>
      </div>
    </div>
  );
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('orders');

const tabs = [
  { id: 'orders', label: 'Orders', icon: ShoppingCart, component: OrderManagement },
  { id: 'test', label: 'Test System', icon: TestTube, component: TestOrder },
  { id: 'clear', label: 'Clear Data', icon: Trash2, component: ClearDataComponent }, // Add this
];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || OrderManagement;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Dropship Admin</h1>
              <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">
                Live System
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="py-6">
        <ActiveComponent />
      </div>
    </div>
  );
}