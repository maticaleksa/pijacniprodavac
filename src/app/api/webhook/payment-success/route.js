// src/app/api/webhook/payment-success/route.js - WITH REAL DATABASE
import { getDatabase } from '../../../../lib/db.js';
import { orders, orderItems } from '../../../../lib/schema.js';
import { eq } from 'drizzle-orm';

export async function POST(request) {
  try {
    const { orderId, paymentId } = await request.json();
    console.log(`🎉 WEBHOOK TRIGGERED! Order #${orderId}, Payment: ${paymentId}`);
    
    const db = getDatabase();
    
    // Update order status to paid
    await db.update(orders)
      .set({ 
        status: 'paid',
        notes: `Payment confirmed: ${paymentId}`,
        updatedAt: new Date().toISOString()
      })
      .where(eq(orders.id, orderId));

    console.log('✅ Order status updated to PAID in database');

    // Get order details with items for notification
    const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));

    if (order && items.length > 0) {
      // Send detailed notification
      await sendOrderNotification(order, items);
    }

    return Response.json({ success: true });

  } catch (error) {
    console.error('❌ Webhook error:', error);
    return Response.json({ success: false }, { status: 500 });
  }
}

async function sendOrderNotification(order, items) {
  const purchaseLinks = items.map(item => {
    const aliexpressUrl = item.productId.includes('aliexpress') 
      ? item.productId 
      : `https://www.aliexpress.com/item/${item.productId}.html`;

    return {
      productTitle: item.productTitle,
      quantity: item.quantity,
      price: item.productPrice,
      aliexpressUrl: aliexpressUrl
    };
  });

  // Calculate profit
  const totalPaid = order.totalAmount;
  const estimatedCost = totalPaid * 0.45; // Assuming 45% cost
  const estimatedProfit = totalPaid - estimatedCost;

  console.log(`
🎉 NEW PAID ORDER #${order.id} - €${order.totalAmount.toFixed(2)}
💰 Estimated Profit: €${estimatedProfit.toFixed(2)} (${((estimatedProfit/totalPaid)*100).toFixed(1)}%)

👤 CUSTOMER DETAILS:
Name: ${order.customerName}
Email: ${order.customerEmail}
Phone: ${order.customerPhone || 'Not provided'}
Address: ${order.customerAddress}

🛒 ITEMS TO BUY ON ALIEXPRESS:
${purchaseLinks.map((link, i) => `
${i + 1}. ${link.productTitle}
   Quantity: ${link.quantity}
   Customer Price: ${link.price}
   AliExpress: ${link.aliexpressUrl}
   
   📋 COPY TO ALIEXPRESS CHECKOUT:
   Name: ${order.customerName}
   Address: ${order.customerAddress}
   Note: "This is dropshipping. No invoices please."
`).join('\n')}

✅ NEXT STEPS:
1. Click AliExpress links above
2. Buy using customer's exact address
3. Choose fastest shipping option
4. Add tracking numbers in admin panel
  `);

  // Send Slack notification if configured
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const slackMessage = {
        text: `🎉 *NEW PAID ORDER #${order.id}* - €${order.totalAmount.toFixed(2)}\n💰 Est. Profit: €${estimatedProfit.toFixed(2)}\n👤 Customer: ${order.customerName}\n📍 ${order.customerAddress}`
      };

      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slackMessage),
      });
      
      console.log('✅ Slack notification sent');
    } catch (slackError) {
      console.error('❌ Slack notification failed:', slackError);
    }
  }
}