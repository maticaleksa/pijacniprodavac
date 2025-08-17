"use client"

import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

const ClearDataComponent = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const clearAllData = async () => {
    const confirmed = window.confirm(
      '⚠️ ARE YOU SURE?\n\nThis will DELETE ALL:\n• Products\n• Orders\n• Order Items\n\nThis cannot be undone!'
    );
    
    if (!confirmed) return;
    
    const doubleConfirm = window.confirm(
      '🚨 FINAL WARNING!\n\nYou will lose ALL data. Type "DELETE" in the next prompt to confirm.'
    );
    
    if (!doubleConfirm) return;
    
    const userInput = window.prompt('Type "DELETE" to confirm data deletion:');
    if (userInput !== 'DELETE') {
      alert('❌ Cancelled - incorrect confirmation text');
      return;
    }

    setLoading(true);
    setResult(null);
    
    try {
      const response = await fetch('/api/clear-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();
      
      if (data.success) {
        setResult('✅ All data cleared! Database is ready for fresh imports.');
        // Refresh the page after 2 seconds
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setResult('❌ Error: ' + data.error);
      }
    } catch (error) {
      setResult('❌ Network error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      maxWidth: '400px', 
      margin: '0 auto', 
      padding: '24px', 
      backgroundColor: 'white', 
      borderRadius: '8px', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)', 
      border: '2px solid #fecaca' 
    }}>
      <h2 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px', 
        color: '#dc2626',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <Trash2 style={{ height: '20px', width: '20px' }} />
        Clear All Data
      </h2>
      
      {result && (
        <div style={{
          marginBottom: '16px',
          padding: '12px',
          borderRadius: '4px',
          border: '1px solid',
          backgroundColor: result.includes('✅') ? '#dcfce7' : '#fef2f2',
          borderColor: result.includes('✅') ? '#16a34a' : '#dc2626',
          color: result.includes('✅') ? '#166534' : '#dc2626'
        }}>
          {result}
        </div>
      )}
      
      <div style={{
        backgroundColor: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '4px',
        padding: '16px',
        marginBottom: '16px'
      }}>
        <h3 style={{ 
          fontWeight: '500', 
          color: '#991b1b', 
          marginBottom: '8px', 
          margin: '0 0 8px 0' 
        }}>
          ⚠️ This will delete:
        </h3>
        <ul style={{ 
          fontSize: '14px', 
          color: '#7f1d1d', 
          lineHeight: '1.5',
          margin: 0,
          paddingLeft: '20px'
        }}>
          <li>All scraped products</li>
          <li>All customer orders</li>
          <li>All order items</li>
          <li>Everything will be gone forever</li>
        </ul>
      </div>
      
      <button
        onClick={clearAllData}
        disabled={loading}
        style={{
          width: '100%',
          backgroundColor: loading ? '#9ca3af' : '#dc2626',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '4px',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          fontSize: '16px'
        }}
      >
        {loading ? (
          <>
            <div style={{
              width: '16px',
              height: '16px',
              border: '2px solid white',
              borderTop: '2px solid transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            Clearing...
          </>
        ) : (
          <>
            <Trash2 style={{ height: '16px', width: '16px' }} />
            Clear All Data
          </>
        )}
      </button>
      
      <p style={{ 
        fontSize: '12px', 
        color: '#6b7280', 
        marginTop: '16px', 
        textAlign: 'center',
        margin: '16px 0 0 0'
      }}>
        Use this to start fresh with the new schema that includes product URLs
      </p>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ClearDataComponent;