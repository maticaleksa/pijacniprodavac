// src/lib/db.js
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import * as schema from './schema.js';

let db = null;

export function getDatabase() {
  if (db) return db;

  // Ensure data directory exists
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'dropship.db');
  const sqlite = new Database(dbPath);
  
  // Enable WAL mode for better performance
  sqlite.pragma('journal_mode = WAL');
  
  db = drizzle(sqlite, { schema });

  // Create tables with updated schema including product_url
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

  console.log('✅ Database initialized with updated schema');

  return db;
}