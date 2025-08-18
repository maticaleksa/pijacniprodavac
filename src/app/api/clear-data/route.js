// src/app/api/clear-data/route.js - ACTUALLY DROP TABLES
import { getDatabase } from '../../../lib/db.js';
import Database from 'better-sqlite3';
import path from 'path';

export async function POST() {
  let sqlite = null;
  
  try {
    console.log('🗑️ DROPPING ALL TABLES AND RECREATING...');
    
    // Create a fresh database connection for raw SQL
    const dataDir = path.join(process.cwd(), 'data');
    const dbPath = path.join(dataDir, 'dropship.db');
    sqlite = new Database(dbPath);
    
    // DROP all tables completely (this removes the old schema)
    sqlite.exec(`
      DROP TABLE IF EXISTS order_items;
      DROP TABLE IF EXISTS orders; 
      DROP TABLE IF EXISTS products;
    `);
    
    console.log('✅ All tables DROPPED successfully');
    
    // Recreate tables with the current schema
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        price TEXT NOT NULL,
        original_price TEXT,
        image TEXT NOT NULL,
        description TEXT,
        product_id TEXT NOT NULL,
        seller TEXT,
        shipping TEXT,
        rating TEXT,
        reviews TEXT,
        url TEXT NOT NULL,
        scraped_at TEXT,
        created_at TEXT
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_phone TEXT,
        customer_address TEXT NOT NULL,
        payment_method TEXT,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'payment_pending',
        notes TEXT,
        created_at TEXT,
        updated_at TEXT
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        product_title TEXT NOT NULL,
        product_price TEXT NOT NULL,
        product_image TEXT NOT NULL,
        product_url TEXT,
        quantity INTEGER NOT NULL,
        created_at TEXT,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      );
    `);
    
    console.log('✅ All tables RECREATED with updated schema including product_url');
    
    // Close the connection
    sqlite.close();
    
    return Response.json({ 
      success: true, 
      message: 'All tables dropped and recreated with new schema! Database is ready.' 
    });

  } catch (error) {
    console.error('❌ Clear data error:', error);
    
    // Try to close the connection if it exists
    try {
      if (sqlite) sqlite.close();
    } catch (closeError) {
      console.error('Error closing database:', closeError);
    }
    
    return Response.json(
      { success: false, error: 'Failed to recreate tables: ' + error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return Response.json({ 
    message: 'Use POST to drop and recreate all tables',
    warning: 'This will DELETE ALL data and recreate tables with the current schema!'
  });
}