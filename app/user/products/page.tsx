"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart, Star, MapPin, Package, Eye, Plus, Minus, X, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearch from "../../../components/AdvancedSearch";
import { useAuth } from "../../../hooks/useAuth";
import { wishlistAPI } from "../../../lib/api";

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

interface CartItem {
  productId: string;
  quantity: number;
}

export default function UserProductsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Load user's wishlist and cart on component mount
  useEffect(() => {
    if (user) {
      loadWishlist();
    }
    loadCart();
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

  const loadCart = () => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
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
      // Redirect to login
      window.location.href = "/auth/login";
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

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const addToCart = (productId: string) => {
    const existingItem = cart.find((item) => item.productId === productId);
    let newCart;

    if (existingItem) {
      newCart = cart.map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      newCart = [...cart, { productId, quantity: 1 }];
    }

    saveCart(newCart);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const newCart = cart.map((item) => (item.productId === productId ? { ...item, quantity } : item));
    saveCart(newCart);
  };

  const removeFromCart = (productId: string) => {
    const newCart = cart.filter((item) => item.productId !== productId);
    saveCart(newCart);
  };

  const getCartQuantity = (productId: string): number => {
    const item = cart.find((item) => item.productId === productId);
    return item?.quantity || 0;
  };

  const getTotalCartItems = (): number => {
    return cart.reduce((total, item) => total + item.quantity, 0);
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

  const openProductModal = (product: Product) => {
    setSelectedProduct(product);
    setShowModal(true);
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
                <h1 className="text-3xl font-bold text-gray-900">Katalog Produk</h1>
                <p className="mt-1 text-sm text-gray-600">Temukan produk kesehatan terbaik dengan pencarian lanjutan</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {user && (
                <Link href="/user/cart" className="relative p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                  <ShoppingCart className="h-6 w-6" />
                  {getTotalCartItems() > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{getTotalCartItems()}</span>}
                </Link>
              )}

              {pagination && (
                <div className="text-sm text-gray-600">
                  Menampilkan {(pagination.currentPage - 1) * pagination.itemsPerPage + 1}-{Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
                  dari {pagination.totalItems} produk
                </div>
              )}
            </div>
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
            {products.map((product) => {
              const cartQuantity = getCartQuantity(product._id);

              return (
                <div key={product._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                  {/* Product Image */}
                  <div className="relative h-48 bg-gray-200">
                    <Image
                      src={getImageSrc(product)}
                      alt={product.name}
                      fill
                      className="object-cover cursor-pointer"
                      onClick={() => openProductModal(product)}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder-product.jpg";
                      }}
                    />

                    {/* Wishlist Button */}
                    <button onClick={() => toggleWishlist(product._id)} className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors duration-200">
                      <Heart className={`h-5 w-5 ${wishlistItems.has(product._id) ? "text-red-500 fill-current" : "text-gray-400"}`} />
                    </button>

                    {/* Stock Badge */}
                    {product.stock === 0 && <div className="absolute bottom-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">Stok Habis</div>}

                    {/* Prescription Badge */}
                    {product.prescriptionRequired && <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium">Resep Dokter</div>}
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <div className="mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 line-clamp-2 cursor-pointer" onClick={() => openProductModal(product)}>
                        {product.name}
                      </h3>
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

                    {/* Price */}
                    <div className="mb-4">
                      <span className="text-2xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
                    </div>

                    {/* Cart Actions */}
                    {user ? (
                      <div className="space-y-2">
                        {cartQuantity === 0 ? (
                          <button
                            onClick={() => addToCart(product._id)}
                            disabled={product.stock === 0}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
                          >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            {product.stock === 0 ? "Stok Habis" : "Tambah ke Keranjang"}
                          </button>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button onClick={() => updateCartQuantity(product._id, cartQuantity - 1)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-lg">
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="px-4 py-2 text-sm font-medium">{cartQuantity}</span>
                              <button
                                onClick={() => updateCartQuantity(product._id, cartQuantity + 1)}
                                disabled={cartQuantity >= product.stock}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-lg disabled:bg-gray-100 disabled:cursor-not-allowed"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                            <button onClick={() => removeFromCart(product._id)} className="text-red-600 hover:text-red-800 text-sm">
                              Hapus
                            </button>
                          </div>
                        )}

                        <button onClick={() => openProductModal(product)} className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center">
                          <Eye className="h-4 w-4 mr-2" />
                          Lihat Detail
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <button onClick={() => (window.location.href = "/auth/login")} className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200">
                          Login untuk Membeli
                        </button>
                        <button onClick={() => openProductModal(product)} className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center">
                          <Eye className="h-4 w-4 mr-2" />
                          Lihat Detail
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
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

      {/* Product Detail Modal */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Detail Produk</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Product Image */}
                <div className="relative h-80 bg-gray-200 rounded-lg overflow-hidden">
                  <Image src={getImageSrc(selectedProduct)} alt={selectedProduct.name} fill className="object-cover" />
                </div>

                {/* Product Info */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h2>
                    <p className="text-lg text-blue-600">{selectedProduct.brand}</p>
                    <p className="text-sm text-gray-600">{selectedProduct.category}</p>
                  </div>

                  {/* Rating */}
                  {selectedProduct.rating > 0 && (
                    <div className="flex items-center">
                      <div className="flex items-center mr-2">{renderStars(selectedProduct.rating)}</div>
                      <span className="text-gray-600">
                        {selectedProduct.rating.toFixed(1)} ({selectedProduct.reviewCount} ulasan)
                      </span>
                    </div>
                  )}

                  {/* Vendor Info */}
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{selectedProduct.vendor.storeName}</span>
                  </div>

                  {/* Price & Stock */}
                  <div>
                    <p className="text-3xl font-bold text-gray-900">{formatCurrency(selectedProduct.price)}</p>
                    <p className="text-sm text-gray-600">Stok tersisa: {selectedProduct.stock}</p>
                    {selectedProduct.prescriptionRequired && <p className="text-sm text-blue-600 font-medium">⚕️ Memerlukan resep dokter</p>}
                  </div>

                  {/* Description */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Deskripsi Produk</h4>
                    <p className="text-gray-600">{selectedProduct.description}</p>
                  </div>

                  {/* Cart Actions */}
                  {user && (
                    <div className="space-y-3">
                      {getCartQuantity(selectedProduct._id) === 0 ? (
                        <button
                          onClick={() => {
                            addToCart(selectedProduct._id);
                            setShowModal(false);
                          }}
                          disabled={selectedProduct.stock === 0}
                          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center text-lg"
                        >
                          <ShoppingCart className="h-6 w-6 mr-2" />
                          {selectedProduct.stock === 0 ? "Stok Habis" : "Tambah ke Keranjang"}
                        </button>
                      ) : (
                        <div className="flex items-center justify-center space-x-4">
                          <div className="flex items-center border border-gray-300 rounded-lg">
                            <button onClick={() => updateCartQuantity(selectedProduct._id, getCartQuantity(selectedProduct._id) - 1)} className="p-3 text-gray-600 hover:bg-gray-100 rounded-l-lg">
                              <Minus className="h-5 w-5" />
                            </button>
                            <span className="px-6 py-3 text-lg font-medium">{getCartQuantity(selectedProduct._id)}</span>
                            <button
                              onClick={() => updateCartQuantity(selectedProduct._id, getCartQuantity(selectedProduct._id) + 1)}
                              disabled={getCartQuantity(selectedProduct._id) >= selectedProduct.stock}
                              className="p-3 text-gray-600 hover:bg-gray-100 rounded-r-lg disabled:bg-gray-100 disabled:cursor-not-allowed"
                            >
                              <Plus className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
