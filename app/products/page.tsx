"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart, Star, MapPin, Package, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearch from "../../components/AdvancedSearch";
import { useAuth } from "../../hooks/useAuth";
import { wishlistAPI } from "../../lib/api";

interface Product {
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

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export default function ProductsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set());

  // Load user's wishlist on component mount
  useEffect(() => {
    if (user) {
      loadWishlist();
    }
  }, [user]);

  const loadWishlist = async () => {
    try {
      const response = await wishlistAPI.getAll();
      const wishlistProductIds = response.data.wishlist.map((item: any) => item.productId._id);
      setWishlistItems(new Set(wishlistProductIds));
    } catch (error) {
      console.error("Failed to load wishlist:", error);
    }
  };

  const handleSearchResults = (searchResults: Product[], searchPagination: Pagination | null) => {
    setProducts(searchResults);
    setPagination(searchPagination);
  };

  const handleSearchLoading = (isLoading: boolean) => {
    setLoading(isLoading);
  };

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      // Redirect to login or show message
      return;
    }

    try {
      if (wishlistItems.has(productId)) {
        await wishlistAPI.remove(productId);
        setWishlistItems((prev) => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });
      } else {
        await wishlistAPI.add(productId);
        setWishlistItems((prev) => new Set(prev).add(productId));
      }
    } catch (error) {
      console.error("Failed to toggle wishlist:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < Math.floor(rating) ? "text-yellow-400 fill-current" : "text-gray-300"}`} />);
  };

  const getImageSrc = (product: Product) => {
    return product.images && product.images.length > 0 ? product.images[0] : "/placeholder-product.jpg";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button onClick={() => router.back()} className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="h-5 w-5" />
                <span className="text-sm font-medium">Kembali</span>
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Produk Kesehatan</h1>
                <p className="mt-1 text-sm text-gray-600">Temukan produk kesehatan terbaik dari apotek dan toko terpercaya</p>
              </div>
            </div>

            {pagination && (
              <div className="text-sm text-gray-600">
                Menampilkan {(pagination.currentPage - 1) * pagination.itemsPerPage + 1}-{Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
                dari {pagination.totalItems} produk
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Advanced Search Component */}
        <AdvancedSearch onResults={handleSearchResults} onLoading={handleSearchLoading} />

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Mencari produk...</span>
          </div>
        )}

        {/* Products Grid */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                {/* Product Image */}
                <div className="relative h-48 bg-gray-200">
                  <Image
                    src={getImageSrc(product)}
                    alt={product.name}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/placeholder-product.jpg";
                    }}
                  />

                  {/* Wishlist Button */}
                  {user && (
                    <button onClick={() => toggleWishlist(product._id)} className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors duration-200">
                      <Heart className={`h-5 w-5 ${wishlistItems.has(product._id) ? "text-red-500 fill-current" : "text-gray-400"}`} />
                    </button>
                  )}

                  {/* Stock Badge */}
                  {product.stock === 0 && <div className="absolute bottom-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">Stok Habis</div>}

                  {/* Prescription Badge */}
                  {product.prescriptionRequired && <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium">Resep Dokter</div>}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <div className="mb-2">
                    <Link href={`/user/products/${product._id}`} className="text-lg font-semibold text-gray-900 hover:text-blue-600 line-clamp-2">
                      {product.name}
                    </Link>
                    <p className="text-sm text-blue-600 font-medium">{product.brand}</p>
                  </div>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">{product.description}</p>

                  {/* Rating */}
                  {product.rating > 0 && (
                    <div className="flex items-center mb-2">
                      <div className="flex items-center mr-2">{renderStars(product.rating)}</div>
                      <span className="text-sm text-gray-600">
                        {product.rating.toFixed(1)} ({product.reviewCount})
                      </span>
                    </div>
                  )}

                  {/* Vendor Info */}
                  <div className="flex items-center text-sm text-gray-600 mb-3">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="truncate">{product.vendor.storeName}</span>
                  </div>

                  {/* Category and Stock */}
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span className="flex items-center">
                      <Package className="h-4 w-4 mr-1" />
                      {product.category}
                    </span>
                    <span>Stok: {product.stock}</span>
                  </div>

                  {/* Price and Action */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
                    </div>

                    <button
                      disabled={product.stock === 0}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-1"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      <span>Beli</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && products.length === 0 && (
          <div className="text-center py-12">
            <Package className="h-24 w-24 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Produk tidak ditemukan</h3>
            <p className="text-gray-600 mb-4">Coba ubah kata kunci pencarian atau filter yang Anda gunakan</p>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-12 flex justify-center">
            <nav className="flex items-center space-x-2">
              <button disabled={!pagination.hasPrevPage} className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400">
                Previous
              </button>

              {Array.from({ length: pagination.totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${i + 1 === pagination.currentPage ? "text-blue-600 bg-blue-50 border border-blue-200" : "text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"}`}
                >
                  {i + 1}
                </button>
              ))}

              <button disabled={!pagination.hasNextPage} className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400">
                Next
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}
