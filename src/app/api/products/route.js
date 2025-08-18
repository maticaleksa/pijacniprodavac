// src/app/api/products/route.js
import { NextResponse } from 'next/server';
import getDatabase from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract query parameters
    const categoryKey = searchParams.get('category');
    const subcategoryName = searchParams.get('subcategory');
    const searchTerm = searchParams.get('search');
    const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')) : undefined;
    const sortBy = searchParams.get('sortBy') || 'newest';
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')) : undefined;
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')) : 0;
    const includeCategories = searchParams.get('includeCategories') === 'true';

    const db = getDatabase();

    // Build products query with category information
    let query = `
      SELECT 
        p.id,
        p.title,
        p.price,
        p.original_price,
        p.image,
        p.description,
        p.product_id,
        p.tags,
        p.brand,
        p.model,
        p.weight,
        p.dimensions,
        p.color,
        p.material,
        p.stock,
        p.sales_count,
        p.view_count,
        p.is_available,
        p.is_featured,
        p.seller,
        p.shipping,
        p.rating,
        p.reviews,
        p.url,
        p.scraped_at,
        p.created_at,
        p.updated_at,
        c.key as category_key,
        c.name as category_name,
        c.icon as category_icon,
        s.name as subcategory_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN subcategories s ON p.subcategory_id = s.id
      WHERE p.is_available = 1
    `;

    let whereConditions = [];
    let params = [];

    // Add filters
    if (categoryKey) {
      whereConditions.push('c.key = ?');
      params.push(categoryKey);
    }

    if (subcategoryName) {
      whereConditions.push('s.name = ?');
      params.push(subcategoryName);
    }

    if (searchTerm) {
      whereConditions.push('(p.title LIKE ? OR p.description LIKE ? OR p.tags LIKE ?)');
      params.push(`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`);
    }

    if (minPrice !== undefined) {
      whereConditions.push('CAST(REPLACE(REPLACE(p.price, "€", ""), "$", "") AS DECIMAL) >= ?');
      params.push(minPrice);
    }

    if (maxPrice !== undefined) {
      whereConditions.push('CAST(REPLACE(REPLACE(p.price, "€", ""), "$", "") AS DECIMAL) <= ?');
      params.push(maxPrice);
    }

    // Add additional WHERE conditions
    if (whereConditions.length > 0) {
      query += ' AND ' + whereConditions.join(' AND ');
    }

    // Add sorting
    switch (sortBy) {
      case 'price-low':
        query += ' ORDER BY CAST(REPLACE(REPLACE(p.price, "€", ""), "$", "") AS DECIMAL) ASC';
        break;
      case 'price-high':
        query += ' ORDER BY CAST(REPLACE(REPLACE(p.price, "€", ""), "$", "") AS DECIMAL) DESC';
        break;
      case 'rating':
        query += ' ORDER BY CAST(p.rating AS DECIMAL) DESC';
        break;
      case 'popularity':
        query += ' ORDER BY p.sales_count DESC, p.view_count DESC';
        break;
      case 'name':
        query += ' ORDER BY p.title ASC';
        break;
      case 'newest':
      default:
        query += ' ORDER BY p.id DESC';
        break;
    }

    // Add pagination
    if (limit) {
      query += ` LIMIT ${limit}`;
    }
    if (offset > 0) {
      query += ` OFFSET ${offset}`;
    }

    console.log('Executing query:', query);
    console.log('With params:', params);

    // Execute query
    const productResults = db.prepare(query).all(...params);

    // Transform products for frontend
    const transformedProducts = productResults.map(product => ({
      id: product.id,
      title: product.title,
      price: product.price,
      originalPrice: product.original_price,
      image: product.image,
      description: product.description,
      productId: product.product_id,
      tags: product.tags ? JSON.parse(product.tags) : [],
      brand: product.brand,
      model: product.model,
      weight: product.weight,
      dimensions: product.dimensions,
      color: product.color,
      material: product.material,
      stock: product.stock || 0,
      salesCount: product.sales_count || 0,
      viewCount: product.view_count || 0,
      isAvailable: product.is_available === 1,
      isFeatured: product.is_featured === 1,
      seller: product.seller,
      shipping: product.shipping,
      rating: product.rating,
      reviews: product.reviews,
      url: product.url,
      scrapedAt: product.scraped_at,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
      
      // Category information
      category: product.category_key,
      categoryName: product.category_name,
      categoryIcon: product.category_icon,
      subcategory: product.subcategory_name
    }));

    // Prepare response
    const response = {
      success: true,
      products: transformedProducts,
      pagination: {
        offset,
        limit,
        total: transformedProducts.length
      }
    };

    // Include categories if requested
    if (includeCategories) {
      const categoriesQuery = `
        SELECT 
          c.id as category_id,
          c.key as category_key,
          c.name as category_name,
          c.icon as category_icon,
          c.description as category_description,
          c.display_order as category_order,
          s.id as subcategory_id,
          s.name as subcategory_name,
          s.display_order as subcategory_order
        FROM categories c
        LEFT JOIN subcategories s ON c.id = s.category_id
        WHERE c.is_active = 1
        ORDER BY c.display_order, s.display_order
      `;

      const categoryResults = db.prepare(categoriesQuery).all();

      // Group by category
      const categoriesMap = new Map();
      
      categoryResults.forEach(row => {
        if (!categoriesMap.has(row.category_id)) {
          categoriesMap.set(row.category_id, {
            id: row.category_id,
            key: row.category_key,
            name: row.category_name,
            icon: row.category_icon,
            description: row.category_description,
            displayOrder: row.category_order,
            subcategories: []
          });
        }
        
        if (row.subcategory_id) {
          categoriesMap.get(row.category_id).subcategories.push({
            id: row.subcategory_id,
            name: row.subcategory_name,
            displayOrder: row.subcategory_order
          });
        }
      });

      response.categories = Array.from(categoriesMap.values());
    }

    console.log(`Returning ${transformedProducts.length} products`);
    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch products',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const productData = await request.json();
    
    // Validate required fields
    const requiredFields = ['title', 'price', 'image', 'productId', 'url'];
    for (const field of requiredFields) {
      if (!productData[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const db = getDatabase();
    const now = new Date().toISOString();

    // Get category and subcategory IDs if provided
    let categoryId = null;
    let subcategoryId = null;

    if (productData.categoryKey) {
      const categoryResult = db.prepare('SELECT id FROM categories WHERE key = ?').get(productData.categoryKey);
      if (categoryResult) {
        categoryId = categoryResult.id;
      }
    }

    if (productData.subcategoryName && categoryId) {
      const subcategoryResult = db.prepare('SELECT id FROM subcategories WHERE category_id = ? AND name = ?').get(categoryId, productData.subcategoryName);
      if (subcategoryResult) {
        subcategoryId = subcategoryResult.id;
      }
    }

    // Insert product with full new schema
    const insertQuery = `
      INSERT INTO products (
        title, price, original_price, image, description, product_id, url,
        category_id, subcategory_id, tags, brand, model, weight, dimensions, color, material,
        stock, sales_count, view_count, is_available, is_featured,
        seller, shipping, rating, reviews, scraped_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = db.prepare(insertQuery).run(
      productData.title,
      productData.price,
      productData.originalPrice || null,
      productData.image,
      productData.description || null,
      productData.productId,
      productData.url,
      categoryId,
      subcategoryId,
      productData.tags ? JSON.stringify(productData.tags) : null,
      productData.brand || null,
      productData.model || null,
      productData.weight || null,
      productData.dimensions || null,
      productData.color || null,
      productData.material || null,
      productData.stock || 0,
      0, // sales_count
      0, // view_count
      1, // is_available
      productData.isFeatured ? 1 : 0,
      productData.seller || null,
      productData.shipping || null,
      productData.rating || null,
      productData.reviews || null,
      productData.scrapedAt || null,
      now,
      now
    );

    return NextResponse.json({
      success: true,
      product: {
        id: result.lastInsertRowid,
        ...productData
      }
    });

  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to create product',
        details: error.message 
      },
      { status: 500 }
    );
  }
}