// src/lib/seedCategories.js
import { db } from './db.js';
import { categories, subcategories } from './schema.js';

export const categoriesData = [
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

export async function seedCategories() {
  try {
    console.log('🌱 Starting to seed categories...');

    // Clear existing data
    await db.delete(subcategories);
    await db.delete(categories);
    console.log('✅ Cleared existing categories and subcategories');

    // Insert categories and subcategories
    for (const categoryData of categoriesData) {
      const { subcategories: subCats, ...categoryInfo } = categoryData;
      
      // Insert category
      const [insertedCategory] = await db.insert(categories).values({
        ...categoryInfo,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }).returning();

      console.log(`✅ Created category: ${categoryInfo.name}`);

      // Insert subcategories
      for (let i = 0; i < subCats.length; i++) {
        await db.insert(subcategories).values({
          categoryId: insertedCategory.id,
          name: subCats[i],
          displayOrder: i + 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        console.log(`  ✅ Created subcategory: ${subCats[i]}`);
      }
    }

    console.log('🎉 Categories seeding completed successfully!');
    
    // Return the created categories for reference
    const allCategories = await db.select().from(categories);
    const allSubcategories = await db.select().from(subcategories);
    
    return {
      categories: allCategories,
      subcategories: allSubcategories
    };

  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  }
}

// Helper function to get category ID by key
export async function getCategoryByKey(key) {
  const result = await db.select().from(categories).where(eq(categories.key, key));
  return result[0] || null;
}

// Helper function to get subcategory ID by name and category
export async function getSubcategoryByName(categoryId, name) {
  const result = await db.select()
    .from(subcategories)
    .where(
      and(
        eq(subcategories.categoryId, categoryId),
        eq(subcategories.name, name)
      )
    );
  return result[0] || null;
}

// Function to run the seeding (call this from your setup script)
if (import.meta.url === `file://${process.argv[1]}`) {
  seedCategories()
    .then(() => {
      console.log('Seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}