// src/app/api/orders/[id]/tracking/route.js
import { getDatabase } from '../../../../../lib/db.js';
import { orders } from '../../../../../lib/schema.js';
import { eq } from 'drizzle-orm';

export async function PUT(request, { params }) {
  try {
    const { trackingNumber, carrier, notes } = await request.json();
    
    // Await params before using it (Next.js requirement)
    const { id } = await params;
    const orderId = parseInt(id);
    
    console.log(`📦 Adding tracking for Order #${orderId}: ${trackingNumber} (${carrier})`);
    
    if (!trackingNumber || !carrier) {
      return Response.json(
        { success: false, error: 'Tracking number and carrier required' },
        { status: 400 }
      );
    }
    
    const db = getDatabase();
    
    // Update order with tracking info
    const trackingNotes = notes ? 
      `Tracking: ${trackingNumber} (${carrier}). ${notes}` : 
      `Tracking: ${trackingNumber} (${carrier})`;
    
    await db.update(orders)
      .set({ 
        status: 'shipped',
        notes: trackingNotes,
        updatedAt: new Date().toISOString()
      })
      .where(eq(orders.id, orderId));

    console.log('✅ Tracking information saved to database');

    // Get customer details for notification
    const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
    
    if (order) {
      console.log(`
📦 ORDER #${order.id} SHIPPED!
👤 Customer: ${order.customerName} (${order.customerEmail})
📞 Phone: ${order.customerPhone || 'Not provided'}
📦 Tracking: ${trackingNumber} 
🚚 Carrier: ${carrier}
📝 Notes: ${notes || 'None'}

📧 Customer would be notified via email with tracking details.
      `);
    }

    return Response.json({ success: true });

  } catch (error) {
    console.error('❌ Tracking update error:', error);
    return Response.json(
      { success: false, error: 'Failed to update tracking' },
      { status: 500 }
    );
  }
}