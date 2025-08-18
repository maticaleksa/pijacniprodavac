// src/stores/productStore.js - Simplified version with direct DB access
import { create } from 'zustand';

// Define categories (matching what's seeded in db.js)
export const PRODUCT_CATEGORIES = {
  'pracenje-i-bezbednost': {
    name: 'Praćenje i bezbednost',
    icon: '🛡️',
    subcategories: [
      'GPS ogrlice za pse / lokatori',
      'LED ogrlice i povoci'
    ]
  },
  'setnja-i-boravak-napolju': {
    name: 'Šetnja i boravak napolju',
    icon: '🚶‍♂️',
    subcategories: [
      'Amovi (hamovi)',
      'Uvlačive povodce',
      'Putne bočice za vodu'
    ]
  },
  'komfor-i-nega': {
    name: 'Komfor i nega',
    icon: '🛏️',
    subcategories: [
      'Kreveti za pse',
      'Alat za negu (četke, makazice za nokte)'
    ]
  },
  'igracke-i-trening': {
    name: 'Igračke i trening',
    icon: '🎾',
    subcategories: [
      'Igračke za žvakanje',
      'Interaktivne igračke (loptice za poslastice, IQ igračke)'
    ]
  }
};

const useProductStore = create((set, get) => ({
  // State
  products: [],
  filteredProducts: [],
  categories: [],
  subcategories: [],
  isLoading: false,
  error: null,
  
  // Filters
  searchTerm: '',
  selectedCategory: '',
  selectedSubcategory: '',
  priceRange: [0, 1000],
  sortBy: 'newest',
  
  // Actions
  setProducts: (products) => {
    set({ products });
    get().applyFilters();
  },
  
  setCategories: (categories, subcategories) => {
    set({ categories, subcategories });
  },
  
  setSearchTerm: (searchTerm) => {
    set({ searchTerm });
    get().applyFilters();
  },
  
  setSelectedCategory: (categoryKey) => {
    set({ 
      selectedCategory: categoryKey,
      selectedSubcategory: '' // Reset subcategory when category changes
    });
    get().applyFilters();
  },
  
  setSelectedSubcategory: (subcategory) => {
    set({ selectedSubcategory: subcategory });
    get().applyFilters();
  },
  
  setPriceRange: (priceRange) => {
    set({ priceRange });
    get().applyFilters();
  },
  
  setSortBy: (sortBy) => {
    set({ sortBy });
    get().applyFilters();
  },
  
  clearFilters: () => {
    set({
      searchTerm: '',
      selectedCategory: '',
      selectedSubcategory: '',
      priceRange: [0, 1000],
      sortBy: 'newest'
    });
    get().applyFilters();
  },
  
  applyFilters: () => {
    const { 
      products, 
      searchTerm, 
      selectedCategory, 
      selectedSubcategory, 
      priceRange, 
      sortBy 
    } = get();
    
    let filtered = products.filter(product => {
      // Search filter
      const matchesSearch = searchTerm === '' || 
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (product.tags && product.tags.some && product.tags.some(tag => 
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        ));
      
      // Category filter
      const matchesCategory = selectedCategory === '' || 
        product.category === selectedCategory;
      
      // Subcategory filter
      const matchesSubcategory = selectedSubcategory === '' || 
        product.subcategory === selectedSubcategory;
      
      // Price filter
      const price = parseFloat(product.price.replace(/[^\d.]/g, ''));
      const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
      
      return matchesSearch && matchesCategory && matchesSubcategory && matchesPrice;
    });

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return parseFloat(a.price.replace(/[^\d.]/g, '')) - parseFloat(b.price.replace(/[^\d.]/g, ''));
        case 'price-high':
          return parseFloat(b.price.replace(/[^\d.]/g, '')) - parseFloat(a.price.replace(/[^\d.]/g, ''));
        case 'rating':
          return parseFloat(b.rating || 0) - parseFloat(a.rating || 0);
        case 'name':
          return a.title.localeCompare(b.title, 'sr');
        case 'popularity':
          return (b.salesCount || 0) - (a.salesCount || 0);
        default: // newest
          return (b.id || 0) - (a.id || 0);
      }
    });

    set({ filteredProducts: filtered });
  },
  
  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    
    try {
      // Fetch products from API
      const response = await fetch('/api/products?includeCategories=true');
      const data = await response.json();
      
      if (data.success) {
        get().setProducts(data.products);
        
        // Set categories if included
        if (data.categories) {
          get().setCategories(data.categories, []);
        }
      } else {
        throw new Error(data.error || 'Failed to fetch products');
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },
  
  // Computed values
  getProductCount: () => get().filteredProducts.length,
  
  getMaxPrice: () => {
    const { products } = get();
    if (products.length === 0) return 1000;
    
    return Math.max(...products.map(p => 
      parseFloat(p.price.replace(/[^\d.]/g, ''))
    ));
  },
  
  getAvailableCategories: () => {
    const { products } = get();
    const usedCategories = [...new Set(products.map(p => p.category))].filter(Boolean);
    
    return Object.entries(PRODUCT_CATEGORIES)
      .filter(([key]) => usedCategories.includes(key))
      .map(([key, value]) => ({ key, ...value }));
  },
  
  getAvailableSubcategories: () => {
    const { products, selectedCategory } = get();
    
    if (!selectedCategory) return [];
    
    const subcategoriesInUse = [...new Set(
      products
        .filter(p => p.category === selectedCategory)
        .map(p => p.subcategory)
    )].filter(Boolean);
    
    return subcategoriesInUse;
  },
  
  getCategoryProductCount: (categoryKey) => {
    const { products } = get();
    return products.filter(p => p.category === categoryKey).length;
  },
  
  getSubcategoryProductCount: (subcategory) => {
    const { products, selectedCategory } = get();
    return products.filter(p => 
      p.category === selectedCategory && p.subcategory === subcategory
    ).length;
  },
  
  // Helper function to get category display name
  getCategoryDisplayName: (categoryKey) => {
    return PRODUCT_CATEGORIES[categoryKey]?.name || categoryKey;
  },
}));

export default useProductStore;