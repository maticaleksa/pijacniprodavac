// src/app/api/orders/route.js - FIXED to properly store URLs
import { getDatabase } from '../../../lib/db.js';
import { orders, orderItems, products } from '../../../lib/schema.js';
import { desc, eq } from 'drizzle-orm';

export async function GET() {
  try {
    console.log('📋 Fetching orders from database...');
    const db = getDatabase();
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    
    console.log('✅ Found', allOrders.length, 'orders in database');
    return Response.json({ 
      success: true, 
      orders: allOrders 
    });

  } catch (error) {
    console.error('❌ Database error:', error);
    return Response.json(
      { success: false, error: 'Database error: ' + error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const orderData = await request.json();
    console.log('📝 Creating order in database for:', orderData.customerName);
    console.log('📦 Order items received:', orderData.items);
    
    const db = getDatabase();
    
    // Create the order
    const newOrder = {
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone || null,
      customerAddress: orderData.customerAddress,
      paymentMethod: orderData.paymentMethod || 'test',
      totalAmount: orderData.totalAmount,
      status: 'payment_pending',
      notes: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const orderResult = await db.insert(orders).values(newOrder).returning();
    const savedOrder = orderResult[0];
    
    console.log('✅ Order saved to database with ID:', savedOrder.id);

    // Create order items with URL lookup - ENHANCED
    if (orderData.items && orderData.items.length > 0) {
      const orderItemsData = [];
      
      for (const item of orderData.items) {
        console.log('🔍 Processing item:', { 
          productId: item.productId, 
          title: item.title,
          productIdType: typeof item.productId 
        });
        
        // Try to get the original product URL
        let productUrl = null;
        
        try {
          // The productId should be the database ID (number)
          if (item.productId && typeof item.productId === 'number') {
            console.log('🔍 Looking up product by ID:', item.productId);
            const product = await db.select().from(products).where(eq(products.id, item.productId)).get();
            
            if (product) {
              productUrl = product.url;
              console.log('✅ Found original URL for product:', product.title, '→', productUrl);
            } else {
              console.log('⚠️ Product not found in database with ID:', item.productId);
            }
          } else {
            console.log('⚠️ Invalid productId type or value:', item.productId, typeof item.productId);
          }
        } catch (error) {
          console.error('❌ Error looking up product URL:', error);
        }
        
        // Create order item data
        const orderItemData = {
          orderId: savedOrder.id,
          productId: item.productId,
          productTitle: item.title,
          productPrice: item.price,
          productImage: item.image,
          productUrl: productUrl, // Store the original URL
          quantity: item.quantity,
          createdAt: new Date().toISOString()
        };
        
        console.log('📝 Order item data:', orderItemData);
        orderItemsData.push(orderItemData);
      }

      // Insert all order items
      await db.insert(orderItems).values(orderItemsData);
      console.log('✅ Order items saved:', orderItemsData.length, 'items');
      
      // Log which items have URLs
      const itemsWithUrls = orderItemsData.filter(item => item.productUrl);
      const itemsWithoutUrls = orderItemsData.filter(item => !item.productUrl);
      
      console.log(`🔗 URLs stored for ${itemsWithUrls.length} items:`, 
        itemsWithUrls.map(item => ({ title: item.productTitle, url: item.productUrl }))
      );
      
      if (itemsWithoutUrls.length > 0) {
        console.log(`⚠️ No URLs for ${itemsWithoutUrls.length} items:`, 
          itemsWithoutUrls.map(item => ({ title: item.productTitle, productId: item.productId }))
        );
      }
    }

    // If this is a test payment, trigger webhook immediately
    if (orderData.triggerWebhook && orderData.paymentId) {
      console.log('🚀 Triggering webhook for test order...');
      
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        await fetch(`${baseUrl}/api/webhook/payment-success`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: savedOrder.id,
            paymentId: orderData.paymentId
          }),
        });
        console.log('✅ Webhook triggered successfully');
      } catch (webhookError) {
        console.error('❌ Webhook trigger failed:', webhookError);
      }
    }

    return Response.json({ 
      success: true, 
      order: savedOrder,
      message: 'Order created successfully!'
    });

  } catch (error) {
    console.error('❌ Create order error:', error);
    return Response.json(
      { success: false, error: 'Failed to create order: ' + error.message },
      { status: 500 }
    );
  }
}