// src/app/api/orders/route.js

import { getDatabase } from '@/lib/db';
import { orders, orderItems } from '@/lib/schema';
import { desc, eq } from 'drizzle-orm';

export async function GET() {
  try {
    const db = getDatabase();
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));

    return Response.json({ 
      success: true, 
      orders: allOrders 
    });

  } catch (error) {
    console.error('Orders API error:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const orderData = await request.json();
    const db = getDatabase();
    
    console.log('Creating new order:', orderData);
    
    // Create the order
    const newOrder = {
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone || null,
      customerAddress: orderData.customerAddress,
      paymentMethod: orderData.paymentMethod || 'bank_transfer',
      totalAmount: orderData.totalAmount,
      status: 'payment_pending',
      notes: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const orderResult = await db.insert(orders).values(newOrder).returning();
    const savedOrder = orderResult[0];

    // Create order items
    if (orderData.items && orderData.items.length > 0) {
      const orderItemsData = orderData.items.map(item => ({
        orderId: savedOrder.id,
        productId: item.productId,
        productTitle: item.title,
        productPrice: item.price,
        productImage: item.image,
        quantity: item.quantity,
        createdAt: new Date().toISOString()
      }));

      await db.insert(orderItems).values(orderItemsData);
    }

    return Response.json({ 
      success: true, 
      order: savedOrder,
      message: 'Order created successfully!'
    });

  } catch (error) {
    console.error('Create order error:', error);
    return Response.json(
      { error: 'Failed to create order', details: error.message },
      { status: 500 }
    );
  }
}