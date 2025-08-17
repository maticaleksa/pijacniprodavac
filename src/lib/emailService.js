// src/lib/emailService.js - Slack Notifications

// Send new order notification to Slack
export const sendOrderNotification = async (order, orderItems) => {
  try {
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    
    if (!webhookUrl) {
      console.log('⚠️ Slack webhook not configured, logging to console instead');
      return logToConsole(order, orderItems);
    }

    const itemsList = orderItems.map(item => 
      `• ${item.productTitle} × ${item.quantity} - ${item.productPrice}`
    ).join('\n');
    
    const slackMessage = {
      channel: "#bingo",
      username: "DropShip Bot",
      icon_emoji: ":shopping_cart:",
      attachments: [
        {
          color: "good", // Green sidebar
          title: `🚨 NEW ORDER #${order.id}`,
          title_link: `http://localhost:3000/admin/orders`, // Link to admin panel
          fields: [
            {
              title: "💰 Total Amount",
              value: `€${order.totalAmount.toFixed(2)}`,
              short: true
            },
            {
              title: "👤 Customer",
              value: `${order.customerName}`,
              short: true
            },
            {
              title: "📧 Email",
              value: `${order.customerEmail}`,
              short: true
            },
            {
              title: "📱 Phone",
              value: `${order.customerPhone || 'Not provided'}`,
              short: true
            },
            {
              title: "💳 Payment Method",
              value: `${order.paymentMethod}`,
              short: true
            },
            {
              title: "⏰ Order Time",
              value: `${new Date(order.createdAt).toLocaleString()}`,
              short: true
            },
            {
              title: "📦 Shipping Address",
              value: order.customerAddress,
              short: false
            },
            {
              title: "🛍️ Items Ordered",
              value: itemsList,
              short: false
            }
          ],
          footer: "DropShip Store",
          footer_icon: "https://emoji.slack-edge.com/T123456/shopping_cart/abc123.png",
          ts: Math.floor(Date.now() / 1000)
        }
      ],
      text: `🎉 New order received! Order #${order.id} for €${order.totalAmount.toFixed(2)}`
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(slackMessage),
    });

    if (response.ok) {
      console.log('✅ Slack notification sent to #bingo channel');
      return { success: true, method: 'slack' };
    } else {
      const errorText = await response.text();
      throw new Error(`Slack webhook failed: ${response.status} - ${errorText}`);
    }
    
  } catch (error) {
    console.error('Failed to send Slack notification:', error);
    // Fallback to console logging
    return logToConsole(order, orderItems);
  }
};

// Send customer confirmation (mock for now - you can contact them manually)
export const sendCustomerConfirmation = async (order, orderItems) => {
  try {
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    
    if (!webhookUrl) {
      console.log(`📧 Customer confirmation needed for ${order.customerEmail}`);
      return { success: true, method: 'console' };
    }

    // Send a reminder to Slack to contact the customer
    const reminderMessage = {
      channel: "#bingo",
      username: "DropShip Bot",
      icon_emoji: ":bell:",
      text: `📧 *Customer Contact Reminder*\n\nContact ${order.customerName} at ${order.customerEmail} for Order #${order.id}\nSend payment instructions for: ${order.paymentMethod}`,
      attachments: [
        {
          color: "warning",
          title: "⚡ Action Required",
          text: "Send payment instructions to customer within 24 hours",
          fields: [
            {
              title: "Customer Email",
              value: order.customerEmail,
              short: true
            },
            {
              title: "Phone",
              value: order.customerPhone || 'Not provided',
              short: true
            }
          ]
        }
      ]
    };

    await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(reminderMessage),
    });

    console.log('✅ Customer contact reminder sent to Slack');
    return { success: true, method: 'slack' };
    
  } catch (error) {
    console.error('Failed to send customer reminder:', error);
    return { success: false, error: error.message };
  }
};

// Fallback console logging function
const logToConsole = (order, orderItems) => {
  const itemsList = orderItems.map(item => 
    `• ${item.productTitle} × ${item.quantity} - ${item.productPrice}`
  ).join('\n');
  
  console.log(`
🚨 NEW ORDER #${order.id} - €${order.totalAmount.toFixed(2)}

Customer: ${order.customerName} (${order.customerEmail})
Payment: ${order.paymentMethod}
Address: ${order.customerAddress}

Items:
${itemsList}

Time: ${new Date(order.createdAt).toLocaleString()}

🔔 SLACK WEBHOOK NOT CONFIGURED - Check .env.local file
  `);
  
  return { success: true, method: 'console' };
};