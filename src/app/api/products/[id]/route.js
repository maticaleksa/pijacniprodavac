// src/app/api/products/[id]/route.js
import { NextResponse } from 'next/server';
import getDatabase from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const db = getDatabase();

    // Get product with category information
    const query = `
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
      WHERE p.id = ?
    `;

    const product = db.prepare(query).get(id);

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Transform product for frontend
    const transformedProduct = {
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
    };

    return NextResponse.json({
      success: true,
      product: transformedProduct
    });

  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch product',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const updateData = await request.json();
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Validate required fields
    if (!updateData.title || !updateData.price) {
      return NextResponse.json(
        { success: false, error: 'Title and price are required' },
        { status: 400 }
      );
    }

    const db = getDatabase();
    const now = new Date().toISOString();

    // Get category and subcategory IDs if provided
    let categoryId = null;
    let subcategoryId = null;

    if (updateData.categoryKey) {
      const categoryResult = db.prepare('SELECT id FROM categories WHERE key = ?').get(updateData.categoryKey);
      if (categoryResult) {
        categoryId = categoryResult.id;
      }
    }

    if (updateData.subcategoryName && categoryId) {
      const subcategoryResult = db.prepare('SELECT id FROM subcategories WHERE category_id = ? AND name = ?').get(categoryId, updateData.subcategoryName);
      if (subcategoryResult) {
        subcategoryId = subcategoryResult.id;
      }
    }

    // Update product
    const updateQuery = `
      UPDATE products SET
        title = ?,
        price = ?,
        original_price = ?,
        image = ?,
        description = ?,
        category_id = ?,
        subcategory_id = ?,
        tags = ?,
        brand = ?,
        model = ?,
        weight = ?,
        dimensions = ?,
        color = ?,
        material = ?,
        stock = ?,
        is_featured = ?,
        seller = ?,
        shipping = ?,
        rating = ?,
        reviews = ?,
        updated_at = ?
      WHERE id = ?
    `;

    const result = db.prepare(updateQuery).run(
      updateData.title,
      updateData.price,
      updateData.originalPrice || null,
      updateData.image || null,
      updateData.description || null,
      categoryId,
      subcategoryId,
      updateData.tags ? JSON.stringify(updateData.tags) : null,
      updateData.brand || null,
      updateData.model || null,
      updateData.weight || null,
      updateData.dimensions || null,
      updateData.color || null,
      updateData.material || null,
      updateData.stock || 0,
      updateData.isFeatured ? 1 : 0,
      updateData.seller || null,
      updateData.shipping || null,
      updateData.rating || null,
      updateData.reviews || null,
      now,
      id
    );

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Product not found or no changes made' },
        { status: 404 }
      );
    }

    // Fetch the updated product
    const updatedProduct = db.prepare(`
      SELECT 
        p.*,
        c.key as category_key,
        c.name as category_name,
        s.name as subcategory_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN subcategories s ON p.subcategory_id = s.id
      WHERE p.id = ?
    `).get(id);

    return NextResponse.json({
      success: true,
      product: updatedProduct,
      message: 'Product updated successfully'
    });

  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update product',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const db = getDatabase();

    // Check if product exists
    const existingProduct = db.prepare('SELECT id, title FROM products WHERE id = ?').get(id);
    
    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Delete the product
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete product' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Product "${existingProduct.title}" deleted successfully`
    });

  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to delete product',
        details: error.message 
      },
      { status: 500 }
    );
  }
}