// src/lib/db.js
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import * as schema from './schema.js';

let db = null;
let sqlite = null;

export function getDatabase() {
  if (sqlite) return sqlite;

  // Ensure data directory exists
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'dropship.db');
  sqlite = new Database(dbPath);

  // Enable WAL mode for better performance
  sqlite.pragma('journal_mode = WAL');

  db = drizzle(sqlite, { schema });

  // Create all tables with the new schema
  sqlite.exec(`
    -- Categories table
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

    -- Subcategories table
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

    -- Products table with full new schema
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      price TEXT NOT NULL,
      original_price TEXT,
      image TEXT NOT NULL,
      description TEXT,
      product_id TEXT NOT NULL,
      
      -- Category references
      category_id INTEGER,
      subcategory_id INTEGER,
      
      -- Additional product fields
      tags TEXT, -- JSON array as text
      brand TEXT,
      model TEXT,
      weight TEXT,
      dimensions TEXT,
      color TEXT,
      material TEXT,
      
      -- Inventory and sales data
      stock INTEGER DEFAULT 0,
      sales_count INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0,
      is_available INTEGER DEFAULT 1,
      is_featured INTEGER DEFAULT 0,
      
      -- Original fields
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

    -- Orders table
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

    -- Order items table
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

  // Seed categories
  seedCategories(sqlite);

  console.log('✅ Fresh database initialized with new schema and categories');
  return sqlite;
}

// Seed Serbian dog product categories
function seedCategories(sqlite) {
  const categoriesData = [
    {
      key: 'pracenje-i-bezbednost',
      name: 'Praćenje i bezbednost',
      icon: '🛡️',
      description: 'Proizvodi za praćenje i bezbednost vašeg psa',
      displayOrder: 1,
      subcategories: [
        'GPS ogrlice za pse / lokatori',
        'LED ogrlice i povoci'
      ]
    },
    {
      key: 'setnja-i-boravak-napolju',
      name: 'Šetnja i boravak napolju',
      icon: '🚶‍♂️',
      description: 'Sve što je potrebno za šetnje i boravak na otvorenom',
      displayOrder: 2,
      subcategories: [
        'Amovi (hamovi)',
        'Uvlačive povodce',
        'Putne bočice za vodu'
      ]
    },
    {
      key: 'komfor-i-nega',
      name: 'Komfor i nega',
      icon: '🛏️',
      description: 'Proizvodi za udobnost i negu vašeg ljubimca',
      displayOrder: 3,
      subcategories: [
        'Kreveti za pse',
        'Alat za negu (četke, makazice za nokte)'
      ]
    },
    {
      key: 'igracke-i-trening',
      name: 'Igračke i trening',
      icon: '🎾',
      description: 'Igračke i pomagala za trening i zabavu',
      displayOrder: 4,
      subcategories: [
        'Igračke za žvakanje',
        'Interaktivne igračke (loptice za poslastice, IQ igračke)'
      ]
    }
  ];

  const now = new Date().toISOString();

  // Check if categories already exist
  const existingCategories = sqlite.prepare('SELECT COUNT(*) as count FROM categories').get();
  if (existingCategories.count > 0) {
    console.log('📋 Categories already exist, skipping seed');
    return;
  }

  console.log('🌱 Seeding Serbian dog product categories...');

  try {
    const insertCategory = sqlite.prepare(`
      INSERT INTO categories (key, name, icon, description, display_order, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `);

    const insertSubcategory = sqlite.prepare(`
      INSERT INTO subcategories (category_id, name, display_order, is_active, created_at, updated_at)
      VALUES (?, ?, ?, 1, ?, ?)
    `);

    for (const categoryData of categoriesData) {
      const { subcategories, ...categoryInfo } = categoryData;
      
      // Insert category
      const categoryResult = insertCategory.run(
        categoryInfo.key,
        categoryInfo.name,
        categoryInfo.icon,
        categoryInfo.description,
        categoryInfo.displayOrder,
        now,
        now
      );

      const categoryId = categoryResult.lastInsertRowid;
      console.log(`✅ Created category: ${categoryInfo.name}`);

      // Insert subcategories
      for (let i = 0; i < subcategories.length; i++) {
        insertSubcategory.run(
          categoryId,
          subcategories[i],
          i + 1,
          now,
          now
        );
        console.log(`  ✅ Created subcategory: ${subcategories[i]}`);
      }
    }

    console.log('🎉 Serbian categories seeded successfully!');

  } catch (error) {
    console.error('❌ Error seeding categories:', error);
  }
}

// Export for compatibility
export { db, sqlite };
export default getDatabase;