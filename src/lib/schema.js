// src/lib/schema.js - Fresh schema for new database
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// Categories table
export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  name: text('name').notNull(),
  icon: text('icon'),
  description: text('description'),
  displayOrder: integer('display_order').default(0),
  isActive: integer('is_active').default(1),
  createdAt: text('created_at'),
  updatedAt: text('updated_at')
});

// Subcategories table
export const subcategories = sqliteTable('subcategories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  categoryId: integer('category_id').references(() => categories.id).notNull(),
  name: text('name').notNull(),
  description: text('description'),
  displayOrder: integer('display_order').default(0),
  isActive: integer('is_active').default(1),
  createdAt: text('created_at'),
  updatedAt: text('updated_at')
});

// Products table with full schema
export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  price: text('price').notNull(),
  originalPrice: text('original_price'),
  image: text('image').notNull(),
  description: text('description'),
  productId: text('product_id').notNull(),
  
  // Category references
  categoryId: integer('category_id').references(() => categories.id),
  subcategoryId: integer('subcategory_id').references(() => subcategories.id),
  
  // Product details
  tags: text('tags'), // JSON array
  brand: text('brand'),
  model: text('model'),
  weight: text('weight'),
  dimensions: text('dimensions'),
  color: text('color'),
  material: text('material'),
  
  // Inventory and sales
  stock: integer('stock').default(0),
  salesCount: integer('sales_count').default(0),
  viewCount: integer('view_count').default(0),
  isAvailable: integer('is_available').default(1),
  isFeatured: integer('is_featured').default(0),
  
  // Original scraping fields
  seller: text('seller'),
  shipping: text('shipping'),
  rating: text('rating'),
  reviews: text('reviews'),
  url: text('url').notNull(),
  scrapedAt: text('scraped_at'),
  createdAt: text('created_at'),
  updatedAt: text('updated_at')
});

// Orders table
export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  customerAddress: text('customer_address').notNull(),
  paymentMethod: text('payment_method'),
  totalAmount: real('total_amount').notNull(),
  status: text('status').default('payment_pending'),
  notes: text('notes'),
  createdAt: text('created_at'),
  updatedAt: text('updated_at')
});

// Order items table
export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').references(() => orders.id),
  productId: integer('product_id').references(() => products.id),
  productTitle: text('product_title').notNull(),
  productPrice: text('product_price').notNull(),
  productImage: text('product_image').notNull(),
  productUrl: text('product_url'),
  quantity: integer('quantity').notNull(),
  createdAt: text('created_at')
});