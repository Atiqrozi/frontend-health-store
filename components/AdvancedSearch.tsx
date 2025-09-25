"use client";
import { useState, useEffect, useCallback } from "react";
import { Search, Filter, X, MapPin, DollarSign, Tag, Package, Star, ChevronDown, ChevronUp } from "lucide-react";
import { searchAPI } from "../lib/api";

interface SearchFilters {
  q: string;
  category: string;
  brand: string[];
  minPrice: string;
  maxPrice: string;
  location: string;
  prescriptionRequired?: boolean;
  inStock: boolean;
  tags: string[];
  sortBy: string;
  sortOrder: string;
}

interface FilterOptions {
  categories: string[];
  brands: string[];
  priceRange: { minPrice: number; maxPrice: number };
  locations: string[];
}

interface SearchResult {
  _id: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  images: string[];
  rating: number;
  reviewCount: number;
  prescriptionRequired: boolean;
  vendor: {
    storeName: string;
    businessAddress: string;
  };
}

interface AdvancedSearchProps {
  onResults: (results: SearchResult[], pagination: any) => void;
  onLoading: (loading: boolean) => void;
}

export default function AdvancedSearch({ onResults, onLoading }: AdvancedSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    q: "",
    category: "",
    brand: [],
    minPrice: "",
    maxPrice: "",
    location: "",
    prescriptionRequired: undefined,
    inStock: false,
    tags: [],
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    categories: [],
    brands: [],
    priceRange: { minPrice: 0, maxPrice: 0 },
    locations: [],
  });

  const [showFilters, setShowFilters] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load filter options on component mount
  useEffect(() => {
    loadFilterOptions();
  }, []);

  const loadFilterOptions = async () => {
    try {
      const response = await searchAPI.getFilterOptions();
      setFilterOptions(response.data.filters);
    } catch (error) {
      console.error("Failed to load filter options:", error);
    }
  };

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (searchFilters: SearchFilters) => {
      await performSearch(searchFilters);
    }, 500),
    []
  );

  // Perform search with current filters
  const performSearch = async (searchFilters: SearchFilters = filters) => {
    try {
      setLoading(true);
      onLoading(true);

      // Clean up empty filters
      const cleanFilters = Object.entries(searchFilters).reduce((acc, [key, value]) => {
        if (value && (typeof value !== "object" || (Array.isArray(value) && value.length > 0))) {
          acc[key] = value;
        }
        return acc;
      }, {} as any);

      const response = await searchAPI.advancedSearch(cleanFilters);
      onResults(response.data.products, response.data.pagination);
    } catch (error) {
      console.error("Search failed:", error);
      onResults([], null);
    } finally {
      setLoading(false);
      onLoading(false);
    }
  };

  // Get search suggestions
  const getSuggestions = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const response = await searchAPI.getSuggestions({ q: query });
      setSuggestions(response.data.suggestions || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error("Failed to get suggestions:", error);
      setSuggestions([]);
    }
  };

  // Handle input change
  const handleInputChange = (field: keyof SearchFilters, value: any) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);

    // Get suggestions for search query
    if (field === "q") {
      getSuggestions(value);
      if (value.length >= 2) {
        debouncedSearch(newFilters);
      }
    } else {
      debouncedSearch(newFilters);
    }
  };

  // Handle brand filter toggle
  const toggleBrand = (brand: string) => {
    const newBrands = filters.brand.includes(brand) ? filters.brand.filter((b) => b !== brand) : [...filters.brand, brand];

    handleInputChange("brand", newBrands);
  };

  // Clear all filters
  const clearFilters = () => {
    const clearedFilters: SearchFilters = {
      q: "",
      category: "",
      brand: [],
      minPrice: "",
      maxPrice: "",
      location: "",
      prescriptionRequired: undefined,
      inStock: false,
      tags: [],
      sortBy: "createdAt",
      sortOrder: "desc",
    };
    setFilters(clearedFilters);
    performSearch(clearedFilters);
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: any) => {
    if (suggestion.type === "product") {
      handleInputChange("q", suggestion.text);
    } else if (suggestion.type === "category") {
      handleInputChange("category", suggestion.text);
    } else if (suggestion.type === "brand") {
      toggleBrand(suggestion.text);
    }
    setShowSuggestions(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      {/* Search Input */}
      <div className="relative mb-4">
        <div className="flex items-center">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Cari produk kesehatan, obat, vitamin..."
              value={filters.q}
              onChange={(e) => handleInputChange("q", e.target.value)}
              onFocus={() => setShowSuggestions(suggestions.length > 0)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
            />
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />

            {/* Search Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {suggestions.map((suggestion, index) => (
                  <div key={index} onClick={() => handleSuggestionClick(suggestion)} className="px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0">
                    <div className="flex items-center space-x-2">
                      {suggestion.type === "product" && <Package className="h-4 w-4 text-blue-500" />}
                      {suggestion.type === "category" && <Tag className="h-4 w-4 text-green-500" />}
                      {suggestion.type === "brand" && <Star className="h-4 w-4 text-purple-500" />}
                      <span className="text-sm font-medium">{suggestion.text}</span>
                      <span className="text-xs text-gray-500 capitalize">{suggestion.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={() => setShowFilters(!showFilters)} className="ml-3 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filter</span>
            {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="border-t pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
              <select value={filters.category} onChange={(e) => handleInputChange("category", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="">Semua Kategori</option>
                {filterOptions.categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline h-4 w-4 mr-1" />
                Lokasi
              </label>
              <select value={filters.location} onChange={(e) => handleInputChange("location", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="">Semua Lokasi</option>
                {filterOptions.locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Urutkan</label>
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split("-");
                  handleInputChange("sortBy", sortBy);
                  handleInputChange("sortOrder", sortOrder);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="createdAt-desc">Terbaru</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
                <option value="rating-desc">Rating Tertinggi</option>
                <option value="name-asc">Nama A-Z</option>
              </select>
            </div>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="inline h-4 w-4 mr-1" />
              Rentang Harga
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Harga minimum"
                value={filters.minPrice}
                onChange={(e) => handleInputChange("minPrice", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="number"
                placeholder="Harga maksimum"
                value={filters.maxPrice}
                onChange={(e) => handleInputChange("maxPrice", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Brand Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {filterOptions.brands.slice(0, 20).map((brand) => (
                <label key={brand} className="inline-flex items-center">
                  <input type="checkbox" checked={filters.brand.includes(brand)} onChange={() => toggleBrand(brand)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                  <span className="ml-2 text-sm text-gray-700">{brand}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Additional Filters */}
          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center">
              <input type="checkbox" checked={filters.inStock} onChange={(e) => handleInputChange("inStock", e.target.checked)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              <span className="ml-2 text-sm text-gray-700">Stok Tersedia</span>
            </label>

            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={filters.prescriptionRequired === true}
                onChange={(e) => handleInputChange("prescriptionRequired", e.target.checked ? true : undefined)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Perlu Resep</span>
            </label>

            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={filters.prescriptionRequired === false}
                onChange={(e) => handleInputChange("prescriptionRequired", e.target.checked ? false : undefined)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Tanpa Resep</span>
            </label>
          </div>

          {/* Clear Filters */}
          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-sm text-gray-600">{loading ? "Mencari..." : "Gunakan filter untuk hasil yang lebih spesifik"}</span>
            <button onClick={clearFilters} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200 flex items-center space-x-1">
              <X className="h-4 w-4" />
              <span>Bersihkan Filter</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Utility function for debouncing
function debounce(func: Function, wait: number) {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
