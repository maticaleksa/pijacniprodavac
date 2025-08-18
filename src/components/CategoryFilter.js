// src/components/CategoryFilter.js
"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Tag, X } from 'lucide-react';
import useProductStore, { PRODUCT_CATEGORIES } from '@/stores/productStore';

const CategoryFilter = ({ className = '' }) => {
  const [expandedCategory, setExpandedCategory] = useState('');
  
  const {
    selectedCategory,
    selectedSubcategory,
    setSelectedCategory,
    setSelectedSubcategory,
    getAvailableCategories,
    getAvailableSubcategories,
    getCategoryProductCount,
    getSubcategoryProductCount,
    clearFilters,
    products
  } = useProductStore();

  const availableCategories = getAvailableCategories();
  const availableSubcategories = getAvailableSubcategories();

  const handleCategoryClick = (categoryKey) => {
    if (selectedCategory === categoryKey) {
      // If clicking the same category, toggle subcategory view
      setExpandedCategory(expandedCategory === categoryKey ? '' : categoryKey);
    } else {
      // Select new category and expand it
      setSelectedCategory(categoryKey);
      setExpandedCategory(categoryKey);
    }
  };

  const handleSubcategoryClick = (subcategory) => {
    if (selectedSubcategory === subcategory) {
      setSelectedSubcategory('');
    } else {
      setSelectedSubcategory(subcategory);
    }
  };

  const clearCategoryFilters = () => {
    setSelectedCategory('');
    setSelectedSubcategory('');
    setExpandedCategory('');
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Kategorije</h3>
        </div>
        
        {(selectedCategory || selectedSubcategory) && (
          <button
            onClick={clearCategoryFilters}
            className="text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
          >
            <X className="h-3 w-3" />
            Očisti
          </button>
        )}
      </div>

      {/* All Products Option */}
      <div className="mb-3">
        <button
          onClick={() => clearCategoryFilters()}
          className={`w-full text-left p-3 rounded-lg transition-colors flex items-center justify-between ${
            !selectedCategory 
              ? 'bg-[#ff6b35] text-white' 
              : 'hover:bg-gray-50 text-gray-700'
          }`}
        >
          <span className="font-medium">Svi proizvodi</span>
          <span className={`text-sm px-2 py-1 rounded ${
            !selectedCategory 
              ? 'bg-white/20 text-white' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            ({products.length})
          </span>
        </button>
      </div>

      {/* Category List */}
      <div className="space-y-2">
        {availableCategories.map(({ key, name, icon }) => {
          const isSelected = selectedCategory === key;
          const isExpanded = expandedCategory === key;
          const productCount = getCategoryProductCount(key);
          const hasSubcategories = PRODUCT_CATEGORIES[key].subcategories.length > 0;

          return (
            <div key={key} className="border border-gray-100 rounded-lg overflow-hidden">
              {/* Main Category */}
              <button
                onClick={() => handleCategoryClick(key)}
                className={`w-full text-left p-3 transition-colors flex items-center justify-between ${
                  isSelected 
                    ? 'bg-[#ff6b35] text-white' 
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{icon}</span>
                  <span className="font-medium text-sm">{name}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${
                    isSelected 
                      ? 'bg-white/20 text-white' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {productCount}
                  </span>
                  
                  {hasSubcategories && (
                    <div className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </button>

              {/* Subcategories */}
              {isExpanded && isSelected && (
                <div className="bg-gray-50 border-t border-gray-200">
                  {availableSubcategories.map((subcategory) => {
                    const isSubSelected = selectedSubcategory === subcategory;
                    const subProductCount = getSubcategoryProductCount(subcategory);
                    
                    if (subProductCount === 0) return null;

                    return (
                      <button
                        key={subcategory}
                        onClick={() => handleSubcategoryClick(subcategory)}
                        className={`w-full text-left p-3 pl-6 transition-colors flex items-center justify-between text-sm ${
                          isSubSelected 
                            ? 'bg-[#ff6b35] text-white' 
                            : 'hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        <span className="text-xs font-medium">{subcategory}</span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          isSubSelected 
                            ? 'bg-white/20 text-white' 
                            : 'bg-gray-200 text-gray-600'
                        }`}>
                          {subProductCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Filter Display */}
      {(selectedCategory || selectedSubcategory) && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="text-sm text-blue-800">
            <strong>Aktivni filter:</strong>
            <div className="mt-1 space-y-1">
              {selectedCategory && (
                <span className="inline-block bg-[#ff6b35] text-white px-2 py-1 rounded text-xs mr-1">
                  {PRODUCT_CATEGORIES[selectedCategory]?.icon} {PRODUCT_CATEGORIES[selectedCategory]?.name}
                </span>
              )}
              {selectedSubcategory && (
                <span className="inline-block bg-blue-600 text-white px-2 py-1 rounded text-xs">
                  {selectedSubcategory}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Category Legend */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 className="text-xs font-semibold text-gray-700 mb-2">Dostupne kategorije:</h4>
        <div className="text-xs text-gray-600 space-y-1">
          {Object.entries(PRODUCT_CATEGORIES).map(([key, category]) => (
            <div key={key} className="flex items-center gap-2">
              <span>{category.icon}</span>
              <span>{category.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryFilter;