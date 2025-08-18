// Create: src/app/api/debug/product-urls/route.js
import { getDatabase } from '../../../../lib/db.js';
import { products, orderItems } from '../../../../lib/schema.js';

export async function GET() {
  try {
    const db = getDatabase();
    
    // Get all products with their URLs
    const allProducts = await db.select().from(products);
    
    // Get all order items with their stored URLs
    const allOrderItems = await db.select().from(orderItems);
    
    return Response.json({
      success: true,
      debug: {
        totalProducts: allProducts.length,
        productsWithUrls: allProducts.filter(p => p.url).length,
        products: allProducts.map(p => ({
          id: p.id,
          title: p.title,
          url: p.url || 'NO URL',
          urlLength: p.url ? p.url.length : 0
        })),
        totalOrderItems: allOrderItems.length,
        orderItemsWithUrls: allOrderItems.filter(item => item.productUrl).length,
        orderItems: allOrderItems.map(item => ({
          id: item.id,
          orderId: item.orderId,
          productId: item.productId,
          productTitle: item.productTitle,
          productUrl: item.productUrl || 'NO URL STORED',
          urlLength: item.productUrl ? item.productUrl.length : 0
        }))
      }
    });

  } catch (error) {
    console.error('❌ Debug error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}