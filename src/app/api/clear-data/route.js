// src/app/api/clear-data/route.js - FIXED
import { getDatabase } from '../../../lib/db.js';
import { products, orders, orderItems } from '../../../lib/schema.js';

export async function POST() {
  try {
    console.log('🗑️ CLEARING ALL DATA...');
    
    const db = getDatabase();
    
    // Delete data using Drizzle ORM (safer approach)
    await db.delete(orderItems); // Delete order items first (foreign key)
    await db.delete(orders);     // Then delete orders
    await db.delete(products);   // Finally delete products
    
    console.log('✅ All data cleared successfully using Drizzle ORM');
    
    return Response.json({ 
      success: true, 
      message: 'All data cleared! Database is ready for fresh imports.' 
    });

  } catch (error) {
    console.error('❌ Clear data error:', error);
    return Response.json(
      { success: false, error: 'Failed to clear data: ' + error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const db = getDatabase();
    
    // Get counts of current data
    const productCount = await db.select().from(products);
    const orderCount = await db.select().from(orders);
    const orderItemCount = await db.select().from(orderItems);
    
    return Response.json({ 
      message: 'Use POST to clear all data',
      warning: 'This will delete ALL products, orders, and order items!',
      currentData: {
        products: productCount.length,
        orders: orderCount.length,
        orderItems: orderItemCount.length
      }
    });
  } catch (error) {
    return Response.json({ 
      message: 'Use POST to clear all data',
      error: error.message 
    });
  }
}