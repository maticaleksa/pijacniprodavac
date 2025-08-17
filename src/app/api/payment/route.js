// src/app/api/payment/route.js - Verifone 2Checkout Integration

export async function POST(request) {
  try {
    const { orderData, returnUrl } = await request.json();
    
    // Calculate total amount
    const totalAmount = orderData.items.reduce((sum, item) => {
      const price = parseFloat(item.price.replace(/[^\d.]/g, ''));
      return sum + (price * item.quantity);
    }, 0);

    // Create order in your database first
    const orderResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: orderData.customerName,
        customerEmail: orderData.customerEmail,
        customerPhone: orderData.customerPhone,
        customerAddress: orderData.customerAddress,
        paymentMethod: 'verifone',
        totalAmount: totalAmount,
        status: 'payment_pending',
        items: orderData.items
      }),
    });

    const order = await orderResponse.json();
    
    if (!order.success) {
      throw new Error('Failed to create order');
    }

    // Build Verifone payment URL
    const verifoneParams = {
      'sid': process.env.VERIFONE_SELLER_ID, // Your 2Checkout seller ID
      'mode': '2CO', // 2Checkout mode
      'li_0_type': 'product',
      'li_0_name': `Order #${order.order.id}`,
      'li_0_description': orderData.items.map(item => `${item.title} x${item.quantity}`).join(', '),
      'li_0_price': totalAmount.toFixed(2),
      'li_0_quantity': '1',
      'currency_code': 'EUR',
      'merchant_order_id': order.order.id.toString(),
      'pay_method': 'CC', // Credit card
      'return_url': returnUrl || `${process.env.NEXT_PUBLIC_BASE_URL}/payment-success`,
      'cancel_return': `${process.env.NEXT_PUBLIC_BASE_URL}/payment-cancelled`,
      'fixed': 'Y', // Fixed price
      'skip_landing': '1', // Skip landing page
      'card_holder_name': orderData.customerName,
      'street_address': orderData.customerAddress,
      'email': orderData.customerEmail,
      'phone': orderData.customerPhone || '',
      'demo': process.env.NODE_ENV === 'development' ? 'Y' : 'N' // Demo mode for testing
    };

    // Build the redirect URL
    const baseUrl = process.env.NODE_ENV === 'development' 
      ? 'https://sandbox.2checkout.com/checkout/purchase'
      : 'https://www.2checkout.com/checkout/purchase';
    
    const params = new URLSearchParams(verifoneParams);
    const paymentUrl = `${baseUrl}?${params.toString()}`;

    return Response.json({
      success: true,
      paymentUrl: paymentUrl,
      orderId: order.order.id
    });

  } catch (error) {
    console.error('Verifone payment error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Webhook handler for payment notifications
export async function PUT(request) {
  try {
    const formData = await request.formData();
    const notification = Object.fromEntries(formData);
    
    // Verify the notification (important for security)
    const expectedHash = require('crypto')
      .createHash('md5')
      .update(
        notification.sale_id + 
        process.env.VERIFONE_SELLER_ID + 
        notification.invoice_id + 
        process.env.VERIFONE_SECRET_WORD
      )
      .digest('hex')
      .toUpperCase();

    if (notification.md5_hash !== expectedHash) {
      console.error('Invalid notification hash');
      return Response.json({ success: false }, { status: 400 });
    }

    // Update order status based on notification
    const orderId = notification.merchant_order_id;
    const paymentStatus = notification.message_type;
    
    let orderStatus = 'payment_pending';
    if (paymentStatus === 'ORDER_CREATED' || paymentStatus === 'INVOICE_STATUS_CHANGED') {
      orderStatus = 'paid';
    } else if (paymentStatus === 'REFUND_ISSUED') {
      orderStatus = 'refunded';
    }

    // Update order in database
    // Note: You'll need to create an update order API endpoint
    await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: orderStatus,
        paymentId: notification.sale_id,
        notes: `Payment ${paymentStatus} via Verifone`
      }),
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ success: false }, { status: 500 });
  }
}