// Create: src/app/api/products/[id]/route.js
import { getDatabase } from '../../../../lib/db.js';
import { products } from '../../../../lib/schema.js';
import { eq } from 'drizzle-orm';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    
    if (!productId || isNaN(productId)) {
      return Response.json(
        { success: false, error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    console.log('🔍 Fetching product with ID:', productId);
    
    const db = getDatabase();
    const product = await db.select().from(products).where(eq(products.id, productId)).get();
    
    if (!product) {
      console.log('❌ Product not found with ID:', productId);
      return Response.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    console.log('✅ Found product:', product.title);

    return Response.json({
      success: true,
      product: product
    });

  } catch (error) {
    console.error('❌ Get product error:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch product: ' + error.message },
      { status: 500 }
    );
  }
}