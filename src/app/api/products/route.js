// src/app/api/products/route.js

import { getDatabase } from '@/lib/db';
import { products } from '@/lib/schema';
import { desc, eq } from 'drizzle-orm';

export async function GET() {
  try {
    const db = getDatabase();
    const allProducts = await db.select().from(products).orderBy(desc(products.createdAt));

    return Response.json({ 
      success: true, 
      products: allProducts 
    });

  } catch (error) {
    console.error('API error:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const productData = await request.json();
    const db = getDatabase();
    
    console.log('Saving edited product:', productData);
    
    const newProduct = {
      title: productData.title,
      price: productData.price,
      originalPrice: productData.original_price || null,
      image: productData.image,
      description: productData.description,
      productId: productData.product_id,
      seller: productData.seller,
      shipping: productData.shipping,
      rating: productData.rating,
      reviews: productData.reviews,
      url: productData.url,
      scrapedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    const result = await db.insert(products).values(newProduct).returning();

    return Response.json({ 
      success: true, 
      product: result[0],
      message: 'Product saved successfully!'
    });

  } catch (error) {
    console.error('POST API error:', error);
    return Response.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = parseInt(searchParams.get('id'));

    if (!productId) {
      return Response.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const db = getDatabase();
    const result = await db.delete(products).where(eq(products.id, productId)).returning();
    
    if (result.length === 0) {
      return Response.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return Response.json({ 
      success: true, 
      message: 'Product deleted successfully' 
    });

  } catch (error) {
    console.error('Delete API error:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}