"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../../hooks/useAuth";
import { wishlistAPI } from "../../../lib/api";
import { Heart, ShoppingCart, Trash2, Star, Package, ArrowLeft, RefreshCw } from "lucide-react";

interface WishlistItem {
  _id: string;
  product: {
    _id: string;
    name: string;
    price: number;
    stock: number;
    category: string;
    description: string;
    imageUrl?: string;
    isActive: boolean;
    vendorId: {
      _id: string;
      storeName: string;
    };
    rating?: number;
    reviews?: number;
  };
  addedAt: string;
}

export default function WishlistPage() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user || user.role !== "user") {
      window.location.href = "/auth/login";
      return;
    }

    fetchWishlist();
  }, [user]);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const response = await wishlistAPI.getAll();
      setWishlist(response.data.wishlist || []);
    } catch (err: any) {
      console.error("Fetch wishlist error:", err);
      setError("Gagal memuat wishlist");
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId: string) => {
    try {
      setRemovingIds((prev) => new Set(Array.from(prev).concat(productId)));

      await wishlistAPI.remove(productId);

      setWishlist((prev) => prev.filter((item) => item.product._id !== productId));

      // Show success message temporarily
      setError("");
    } catch (err: any) {
      console.error("Remove from wishlist error:", err);
      setError("Gagal menghapus dari wishlist");
    } finally {
      setRemovingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const clearWishlist = async () => {
    if (!confirm("Apakah Anda yakin ingin mengosongkan seluruh wishlist?")) {
      return;
    }

    try {
      setLoading(true);
      await wishlistAPI.clear();
      setWishlist([]);
    } catch (err: any) {
      console.error("Clear wishlist error:", err);
      setError("Gagal mengosongkan wishlist");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== "user") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
          <p className="text-gray-600">Anda tidak memiliki akses ke halaman ini.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Memuat wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            {/* Breadcrumb */}
            <nav className="text-sm text-gray-600 mb-4">
              <Link href="/user/dashboard" className="text-blue-600 hover:text-blue-700 flex items-center">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Kembali ke Dashboard
              </Link>
            </nav>

            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                  <Heart className="h-8 w-8 text-red-500 mr-3" />
                  Wishlist Saya
                </h1>
                <p className="mt-1 text-sm text-gray-600">{wishlist.length} produk dalam wishlist</p>
              </div>

              {wishlist.length > 0 && (
                <button onClick={clearWishlist} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Kosongkan Semua
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError("")} className="text-red-700 hover:text-red-900">
              ×
            </button>
          </div>
        )}

        {wishlist.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-24 w-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Wishlist Kosong</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">Belum ada produk dalam wishlist Anda. Mulai jelajahi produk dan tambahkan yang Anda sukai!</p>
            <Link href="/user/products" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 inline-flex items-center">
              <ShoppingCart className="h-5 w-5 mr-2" />
              Jelajahi Produk
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map((item) => (
              <div key={item._id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
                {/* Product Image */}
                <div className="relative">
                  <Link href={`/user/products`}>
                    {item.product.imageUrl ? (
                      <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-48 object-cover" />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                        <Package className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                  </Link>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromWishlist(item.product._id)}
                    disabled={removingIds.has(item.product._id)}
                    className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors duration-200 disabled:bg-gray-100"
                  >
                    {removingIds.has(item.product._id) ? <RefreshCw className="h-5 w-5 text-gray-400 animate-spin" /> : <Heart className="h-5 w-5 text-red-500 fill-current" />}
                  </button>

                  {/* Stock Badge */}
                  <div className="absolute bottom-2 left-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${item.product.stock > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{item.product.stock > 0 ? `Stok: ${item.product.stock}` : "Habis"}</span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <Link href="/user/products" className="block">
                    <h3 className="text-lg font-medium text-gray-900 mb-1 hover:text-blue-600 transition-colors duration-200">{item.product.name}</h3>
                  </Link>

                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-gray-600">by {item.product.vendorId.storeName}</p>
                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">{item.product.category}</span>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center mb-3">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < Math.floor(item.product.rating || 0) ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">({item.product.reviews || 0})</span>
                  </div>

                  {/* Price */}
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-xl font-bold text-blue-600">Rp {item.product.price.toLocaleString("id-ID")}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <Link href="/user/products" className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Lihat Detail
                    </Link>

                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Ditambahkan:</span>
                      <span>{new Date(item.addedAt).toLocaleDateString("id-ID")}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {wishlist.length > 0 && (
          <div className="mt-12 bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Aksi Cepat</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/user/products" className="bg-blue-50 p-4 rounded-lg text-center hover:bg-blue-100 transition-colors duration-200">
                <ShoppingCart className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="font-medium text-blue-900">Jelajahi Produk</p>
                <p className="text-sm text-blue-600">Temukan produk lainnya</p>
              </Link>

              <Link href="/user/cart" className="bg-green-50 p-4 rounded-lg text-center hover:bg-green-100 transition-colors duration-200">
                <Package className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="font-medium text-green-900">Lihat Keranjang</p>
                <p className="text-sm text-green-600">Cek produk di keranjang</p>
              </Link>

              <button onClick={fetchWishlist} className="bg-gray-50 p-4 rounded-lg text-center hover:bg-gray-100 transition-colors duration-200">
                <RefreshCw className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                <p className="font-medium text-gray-900">Refresh</p>
                <p className="text-sm text-gray-600">Perbarui wishlist</p>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
