// src/lib/categoryUtils.js
import { db } from './db.js';
import { categories, subcategories, products } from './schema.js';
import { eq, and, like, desc, asc, sql } from 'drizzle-orm';

// Get all categories with their subcategories
export async function getAllCategoriesWithSubcategories() {
  try {
    const result = await db.select({
      categoryId: categories.id,
      categoryKey: categories.key,
      categoryName: categories.name,
      categoryIcon: categories.icon,
      categoryDescription: categories.description,
      categoryOrder: categories.displayOrder,
      subcategoryId: subcategories.id,
      subcategoryName: subcategories.name,
      subcategoryOrder: subcategories.displayOrder
    })
    .from(categories)
    .leftJoin(subcategories, eq(categories.id, subcategories.categoryId))
    .where(eq(categories.isActive, 1))
    .orderBy(categories.displayOrder, subcategories.displayOrder);

    // Group by category
    const categoriesMap = new Map();
    
    result.forEach(row => {
      if (!categoriesMap.has(row.categoryId)) {
        categoriesMap.set(row.categoryId, {
          id: row.categoryId,
          key: row.categoryKey,
          name: row.categoryName,
          icon: row.categoryIcon,
          description: row.categoryDescription,
          displayOrder: row.categoryOrder,
          subcategories: []
        });
      }
      
      if (row.subcategoryId) {
        categoriesMap.get(row.categoryId).subcategories.push({
          id: row.subcategoryId,
          name: row.subcategoryName,
          displayOrder: row.subcategoryOrder
        });
      }
    });

    return Array.from(categoriesMap.values());
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
}

// Get products with category information
export async function getProductsWithCategories(filters = {}) {
  try {
    const {
      categoryId,
      subcategoryId,
      searchTerm,
      minPrice,
      maxPrice,
      sortBy = 'newest',
      limit,
      offset = 0
    } = filters;

    let query = db.select({
      // Product fields
      id: products.id,
      title: products.title,
      price: products.price,
      originalPrice: products.originalPrice,
      image: products.image,
      description: products.description,
      productId: products.productId,
      tags: products.tags,
      brand: products.brand,
      rating: products.rating,
      reviews: products.reviews,
      url: products.url,
      stock: products.stock,
      salesCount: products.salesCount,
      isAvailable: products.isAvailable,
      isFeatured: products.isFeatured,
      createdAt: products.createdAt,
      
      // Category fields
      categoryId: categories.id,
      categoryKey: categories.key,
      categoryName: categories.name,
      categoryIcon: categories.icon,
      
      // Subcategory fields
      subcategoryId: subcategories.id,
      subcategoryName: subcategories.name
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(subcategories, eq(products.subcategoryId, subcategories.id))
    .where(eq(products.isAvailable, 1));

    // Apply filters
    const conditions = [];

    if (categoryId) {
      conditions.push(eq(products.categoryId, categoryId));
    }

    if (subcategoryId) {
      conditions.push(eq(products.subcategoryId, subcategoryId));
    }

    if (searchTerm) {
      conditions.push(
        sql`(${products.title} LIKE ${`%${searchTerm}%`} OR 
            ${products.description} LIKE ${`%${searchTerm}%`} OR 
            ${products.tags} LIKE ${`%${searchTerm}%`})`
      );
    }

    if (minPrice !== undefined) {
      conditions.push(sql`CAST(REPLACE(${products.price}, '€', '') AS DECIMAL) >= ${minPrice}`);
    }

    if (maxPrice !== undefined) {
      conditions.push(sql`CAST(REPLACE(${products.price}, '€', '') AS DECIMAL) <= ${maxPrice}`);
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply sorting
    switch (sortBy) {
      case 'price-low':
        query = query.orderBy(sql`CAST(REPLACE(${products.price}, '€', '') AS DECIMAL) ASC`);
        break;
      case 'price-high':
        query = query.orderBy(sql`CAST(REPLACE(${products.price}, '€', '') AS DECIMAL) DESC`);
        break;
      case 'rating':
        query = query.orderBy(sql`CAST(${products.rating} AS DECIMAL) DESC`);
        break;
      case 'popularity':
        query = query.orderBy(desc(products.salesCount));
        break;
      case 'name':
        query = query.orderBy(asc(products.title));
        break;
      case 'newest':
      default:
        query = query.orderBy(desc(products.id));
        break;
    }

    // Apply pagination
    if (limit) {
      query = query.limit(limit);
    }
    if (offset > 0) {
      query = query.offset(offset);
    }

    return await query;
  } catch (error) {
    console.error('Error fetching products with categories:', error);
    throw error;
  }
}

// Get product count by category
export async function getProductCountByCategory() {
  try {
    const result = await db.select({
      categoryId: categories.id,
      categoryKey: categories.key,
      categoryName: categories.name,
      productCount: sql`COUNT(${products.id})`
    })
    .from(categories)
    .leftJoin(products, and(
      eq(categories.id, products.categoryId),
      eq(products.isAvailable, 1)
    ))
    .where(eq(categories.isActive, 1))
    .groupBy(categories.id)
    .orderBy(categories.displayOrder);

    return result;
  } catch (error) {
    console.error('Error fetching product count by category:', error);
    throw error;
  }
}

// Get product count by subcategory
export async function getProductCountBySubcategory(categoryId) {
  try {
    const result = await db.select({
      subcategoryId: subcategories.id,
      subcategoryName: subcategories.name,
      productCount: sql`COUNT(${products.id})`
    })
    .from(subcategories)
    .leftJoin(products, and(
      eq(subcategories.id, products.subcategoryId),
      eq(products.isAvailable, 1)
    ))
    .where(and(
      eq(subcategories.categoryId, categoryId),
      eq(subcategories.isActive, 1)
    ))
    .groupBy(subcategories.id)
    .orderBy(subcategories.displayOrder);

    return result;
  } catch (error) {
    console.error('Error fetching product count by subcategory:', error);
    throw error;
  }
}

// Create a new product with category assignment
export async function createProductWithCategory(productData) {
  try {
    const {
      categoryKey,
      subcategoryName,
      ...productFields
    } = productData;

    // Get category ID
    let categoryId = null;
    if (categoryKey) {
      const category = await db.select().from(categories).where(eq(categories.key, categoryKey));
      if (category.length > 0) {
        categoryId = category[0].id;
      }
    }

    // Get subcategory ID
    let subcategoryId = null;
    if (subcategoryName && categoryId) {
      const subcategory = await db.select()
        .from(subcategories)
        .where(and(
          eq(subcategories.categoryId, categoryId),
          eq(subcategories.name, subcategoryName)
        ));
      if (subcategory.length > 0) {
        subcategoryId = subcategory[0].id;
      }
    }

    // Create product
    const result = await db.insert(products).values({
      ...productFields,
      categoryId,
      subcategoryId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }).returning();

    return result[0];
  } catch (error) {
    console.error('Error creating product with category:', error);
    throw error;
  }
}

// Update product category
export async function updateProductCategory(productId, categoryKey, subcategoryName = null) {
  try {
    // Get category ID
    let categoryId = null;
    if (categoryKey) {
      const category = await db.select().from(categories).where(eq(categories.key, categoryKey));
      if (category.length > 0) {
        categoryId = category[0].id;
      }
    }

    // Get subcategory ID
    let subcategoryId = null;
    if (subcategoryName && categoryId) {
      const subcategory = await db.select()
        .from(subcategories)
        .where(and(
          eq(subcategories.categoryId, categoryId),
          eq(subcategories.name, subcategoryName)
        ));
      if (subcategory.length > 0) {
        subcategoryId = subcategory[0].id;
      }
    }

    // Update product
    const result = await db.update(products)
      .set({
        categoryId,
        subcategoryId,
        updatedAt: new Date().toISOString()
      })
      .where(eq(products.id, productId))
      .returning();

    return result[0];
  } catch (error) {
    console.error('Error updating product category:', error);
    throw error;
  }
}

// Get featured products by category
export async function getFeaturedProductsByCategory(categoryKey = null, limit = 8) {
  try {
    let query = db.select({
      id: products.id,
      title: products.title,
      price: products.price,
      originalPrice: products.originalPrice,
      image: products.image,
      rating: products.rating,
      salesCount: products.salesCount,
      categoryName: categories.name,
      categoryKey: categories.key,
      subcategoryName: subcategories.name
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(subcategories, eq(products.subcategoryId, subcategories.id))
    .where(and(
      eq(products.isAvailable, 1),
      eq(products.isFeatured, 1)
    ));

    if (categoryKey) {
      query = query.where(eq(categories.key, categoryKey));
    }

    query = query
      .orderBy(desc(products.salesCount), desc(products.id))
      .limit(limit);

    return await query;
  } catch (error) {
    console.error('Error fetching featured products:', error);
    throw error;
  }
}

// Search products across all categories
export async function searchProducts(searchTerm, filters = {}) {
  const {
    categoryKey,
    subcategoryName,
    minPrice,
    maxPrice,
    sortBy = 'relevance',
    limit = 20,
    offset = 0
  } = filters;

  return await getProductsWithCategories({
    searchTerm,
    categoryId: categoryKey ? await getCategoryIdByKey(categoryKey) : undefined,
    subcategoryId: subcategoryName ? await getSubcategoryIdByName(subcategoryName) : undefined,
    minPrice,
    maxPrice,
    sortBy,
    limit,
    offset
  });
}

// Helper functions
async function getCategoryIdByKey(key) {
  const result = await db.select().from(categories).where(eq(categories.key, key));
  return result[0]?.id || null;
}

async function getSubcategoryIdByName(name) {
  const result = await db.select().from(subcategories).where(eq(subcategories.name, name));
  return result[0]?.id || null;
}