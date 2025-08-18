// Create: src/app/sitemap.js
import { getDatabase } from '../lib/db.js';
import { products } from '../lib/schema.js';

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  
  try {
    // Get all products from database
    const db = getDatabase();
    const allProducts = await db.select().from(products);

    // Static pages
    const staticPages = [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
      {
        url: `${baseUrl}/admin`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.3,
      },
    ];

    // Dynamic product pages
    const productPages = allProducts.map((product) => {
      // Create SEO-friendly URL slug
      const slug = product.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');

      return {
        url: `${baseUrl}/product/${product.id}/${slug}`,
        lastModified: new Date(product.createdAt || product.scrapedAt),
        changeFrequency: 'weekly',
        priority: 0.8,
      };
    });

    return [...staticPages, ...productPages];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    // Return at least static pages if database fails
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
    ];
  }
}