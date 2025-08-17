// src/app/api/orders/[id]/details/route.js - Simplified with direct URL access
import { getDatabase } from '../../../../../lib/db.js';
import { orders, orderItems } from '../../../../../lib/schema.js';
import { eq } from 'drizzle-orm';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const orderId = parseInt(id);
    
    console.log('🔍 Fetching details for order:', orderId);
    
    const db = getDatabase();
    
    // Get order details
    const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
    
    if (!order) {
      return Response.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }
    
    // Get order items (URL is now stored directly in orderItems)
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    
    console.log('✅ Found order with', items.length, 'items');
    console.log('🔗 Items with URLs:', items.map(item => ({ 
      title: item.productTitle, 
      url: item.productUrl || 'No URL stored'
    })));
    
    return Response.json({
      success: true,
      order: order,
      items: items.map(item => ({
        orderItemId: item.id,
        orderId: item.orderId,
        quantity: item.quantity,
        productTitle: item.productTitle,
        productPrice: item.productPrice,
        productImage: item.productImage,
        originalUrl: item.productUrl, // Direct access to stored URL
        createdAt: item.createdAt
      })),
      totalItems: items.length
    });

  } catch (error) {
    console.error('❌ Order details error:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch order details' },
      { status: 500 }
    );
  }
}