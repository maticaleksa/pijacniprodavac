// src/app/api/products/[id]/route.js
import { getDrizzle } from '../../../../lib/db.js';
import { products } from '../../../../lib/schema.js';
import { eq } from 'drizzle-orm';

export async function GET(_req, { params }) {
  try {
    const id = Number(params.id);
    if (!Number.isFinite(id)) {
      return Response.json({ success: false, error: 'Invalid product ID' }, { status: 400 });
    }

    const db = getDrizzle(); // Drizzle instance, not raw sqlite
    const product = db.select().from(products).where(eq(products.id, id)).get();

    if (!product) {
      return Response.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    return Response.json({ success: true, product });
  } catch (error) {
    console.error('Get product error:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch product: ' + error.message },
      { status: 500 }
    );
  }
}
