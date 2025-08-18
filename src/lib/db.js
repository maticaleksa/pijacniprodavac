// src/lib/db.js
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import * as schema from './schema.js';

let sqlite = null;     // raw better-sqlite3 singleton
let drizzleDb = null;  // drizzle singleton

export function getDatabase() {
  if (sqlite) return sqlite;

  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'dropship.db');
  sqlite = new Database(dbPath);

  // Performance and durability settings
  sqlite.pragma('journal_mode = WAL');

  // Create tables if they do not exist
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      icon TEXT,
      description TEXT,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS subcategories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      price TEXT NOT NULL,
      original_price TEXT,
      image TEXT NOT NULL,
      description TEXT,
      product_id TEXT NOT NULL,
      category_id INTEGER,
      subcategory_id INTEGER,
      tags TEXT,
      brand TEXT,
      model TEXT,
      weight TEXT,
      dimensions TEXT,
      color TEXT,
      material TEXT,
      stock INTEGER DEFAULT 0,
      sales_count INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0,
      is_available INTEGER DEFAULT 1,
      is_featured INTEGER DEFAULT 0,
      seller TEXT,
      shipping TEXT,
      rating TEXT,
      reviews TEXT,
      url TEXT NOT NULL,
      scraped_at TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (subcategory_id) REFERENCES subcategories(id)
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

  // Optional: your existing seedCategories(sqlite) call stays as-is.
  // seedCategories(sqlite);

  return sqlite;
}

// New: Drizzle getter built on top of the same sqlite singleton
export function getDrizzle() {
  if (drizzleDb) return drizzleDb;
  const sqliteConn = getDatabase();
  drizzleDb = drizzle(sqliteConn, { schema });
  return drizzleDb;
}

// For compatibility if you previously did default import getDatabase
export default getDatabase;

// If you need to re-export raw instances in some modules:
// export { sqlite as rawSqlite, drizzleDb as rawDrizzle };
