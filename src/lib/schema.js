// src/lib/schema.js

import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  price: text('price').notNull(),
  originalPrice: text('original_price'),
  image: text('image').notNull(),
  description: text('description'),
  productId: text('product_id').notNull(),
  seller: text('seller'),
  shipping: text('shipping'),
  rating: text('rating'),
  reviews: text('reviews'),
  url: text('url').notNull(),
  scrapedAt: text('scraped_at'),
  createdAt: text('created_at')
});

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  customerAddress: text('customer_address').notNull(),
  paymentMethod: text('payment_method'), // 'bank_transfer', 'paypal', 'crypto', etc.
  totalAmount: real('total_amount').notNull(),
  status: text('status').default('payment_pending'), // 'payment_pending', 'paid', 'shipped', 'delivered', 'cancelled'
  notes: text('notes'), // Admin notes
  createdAt: text('created_at'),
  updatedAt: text('updated_at')
});

export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').references(() => orders.id),
  productId: integer('product_id').references(() => products.id),
  productTitle: text('product_title').notNull(), // Store title at time of order
  productPrice: text('product_price').notNull(), // Store price at time of order
  productImage: text('product_image').notNull(), // Store image at time of order
  quantity: integer('quantity').notNull(),
  createdAt: text('created_at')
});