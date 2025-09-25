"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { productsAPI, ordersAPI } from "../../../lib/api";
import { Product, Order } from "../../../types";
import { ShoppingBag, Package, Heart, User, LogOut, Search, Star, Plus, Minus } from "lucide-react";
import Link from "next/link";

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [cart, setCart] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    if (!user || user.role !== "user") {
      window.location.href = "/auth/login";
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [productsResponse, ordersResponse] = await Promise.all([productsAPI.getAll({ page: 1, limit: 12 }), ordersAPI.getMyOrders()]);

      setProducts(productsResponse.data || []);
      setOrders(ordersResponse.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ["Obat-obatan", "Vitamin & Suplemen", "Perawatan Kulit", "Alat Kesehatan", "Herbal", "Bayi & Anak"];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory && product.isActive;
  });

  const addToCart = (productId: string) => {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const newCart = { ...prev };
      if (newCart[productId] > 1) {
        newCart[productId]--;
      } else {
        delete newCart[productId];
      }
      return newCart;
    });
  };

  const getTotalCartItems = () => {
    return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  };

  const getTotalCartPrice = () => {
    return Object.entries(cart).reduce((total, [productId, quantity]) => {
      const product = products.find((p) => p.id === productId);
      return total + (product ? product.price * quantity : 0);
    }, 0);
  };

  if (!user || user.role !== "user") {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-primary-600 text-white p-2 rounded-lg">
                <div className="w-6 h-6 flex items-center justify-center font-bold">H</div>
              </div>
              <span className="text-xl font-bold text-gray-900">Health Store</span>
            </Link>

            {/* Search */}
            <div className="flex-1 max-w-2xl mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Cari produk kesehatan..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Navigation Menu */}
            <div className="flex items-center space-x-2">
              {/* Products Button */}
              <Link href="/user/products" className="flex items-center space-x-1 px-3 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                <Package className="h-4 w-4" />
                <span className="text-sm font-medium">Produk</span>
              </Link>

              {/* Wishlist Button */}
              <Link href="/user/wishlist" className="flex items-center space-x-1 px-3 py-2 text-gray-700 hover:text-pink-600 hover:bg-pink-50 rounded-lg transition-colors">
                <Heart className="h-4 w-4" />
                <span className="text-sm font-medium">Wishlist</span>
              </Link>

              {/* Cart */}
              <Link href="/user/cart" className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <ShoppingBag className="h-6 w-6" />
                {getTotalCartItems() > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{getTotalCartItems()}</span>}
              </Link>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              {/* User Dropdown */}
              <div className="relative group">
                <button className="flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900">
                  <div className="bg-primary-100 p-2 rounded-full">
                    <User className="h-4 w-4 text-primary-600" />
                  </div>
                  <span>{user.name}</span>
                </button>

                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div className="py-1">
                    <button onClick={logout} className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Quick Actions */}
            <div className="space-y-4 mb-8">
              <Link href="/user/products" className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg shadow-sm block hover:shadow-md transition-all transform hover:scale-105">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Search className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-100">Jelajahi Produk</p>
                    <p className="text-lg font-semibold">Cari & Beli</p>
                  </div>
                </div>
              </Link>

              <Link href="/user/wishlist" className="bg-gradient-to-r from-pink-500 to-red-500 text-white p-4 rounded-lg shadow-sm block hover:shadow-md transition-all transform hover:scale-105">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Heart className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-pink-100">Wishlist Saya</p>
                    <p className="text-lg font-semibold">Produk Favorit</p>
                  </div>
                </div>
              </Link>

              <Link href="/user/cart" className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg shadow-sm block hover:shadow-md transition-all transform hover:scale-105">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <ShoppingBag className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-green-100">Keranjang Belanja</p>
                    <p className="text-lg font-semibold">{getTotalCartItems()} item</p>
                  </div>
                </div>
              </Link>
            </div>

            {/* Stats Cards */}
            <div className="space-y-4 mb-8">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Package className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Pesanan</p>
                    <p className="text-lg font-semibold">{orders.length}</p>
                  </div>
                </div>
              </div>

              <Link href="/user/profile" className="bg-white p-4 rounded-lg shadow-sm block hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <User className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Kelola Profil</p>
                    <p className="text-lg font-semibold">Pengaturan</p>
                  </div>
                </div>
              </Link>
            </div>

            {/* Categories Filter */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Kategori</h3>
              <div className="space-y-2">
                <button onClick={() => setSelectedCategory("")} className={`w-full text-left px-3 py-2 rounded-lg text-sm ${!selectedCategory ? "bg-primary-100 text-primary-600" : "text-gray-600 hover:bg-gray-100"}`}>
                  Semua Kategori
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${selectedCategory === category ? "bg-primary-100 text-primary-600" : "text-gray-600 hover:bg-gray-100"}`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Cart Summary (if items in cart) */}
            {getTotalCartItems() > 0 && (
              <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Total Keranjang</p>
                    <p className="text-lg font-semibold">Rp {getTotalCartPrice().toLocaleString("id-ID")}</p>
                  </div>
                  <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">Checkout</button>
                </div>
              </div>
            )}

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {/* Product Image */}
                  <div className="aspect-w-1 aspect-h-1 bg-gray-200">
                    {product.images && product.images.length > 0 ? (
                      <img src={product.images[0]} alt={product.name} className="w-full h-48 object-cover" />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                        <Package className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{product.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{product.brand}</p>

                    {/* Rating */}
                    <div className="flex items-center space-x-1 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="h-3 w-3 fill-current text-yellow-400" />
                      ))}
                      <span className="text-xs text-gray-500 ml-1">(4.5)</span>
                    </div>

                    {/* Price & Stock */}
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <p className="text-lg font-bold text-primary-600">Rp {product.price.toLocaleString("id-ID")}</p>
                        <p className="text-xs text-gray-500">Stok: {product.stock}</p>
                      </div>
                    </div>

                    {/* Add to Cart */}
                    <div className="flex items-center justify-between">
                      {cart[product.id] ? (
                        <div className="flex items-center space-x-2">
                          <button onClick={() => removeFromCart(product.id)} className="p-1 bg-gray-200 rounded-lg hover:bg-gray-300">
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="px-2 py-1 bg-gray-100 rounded text-sm font-medium">{cart[product.id]}</span>
                          <button onClick={() => addToCart(product.id)} className="p-1 bg-gray-200 rounded-lg hover:bg-gray-300">
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(product.id)}
                          disabled={product.stock === 0}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium ${product.stock > 0 ? "bg-primary-600 text-white hover:bg-primary-700" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}
                        >
                          {product.stock > 0 ? "Tambah ke Keranjang" : "Stok Habis"}
                        </button>
                      )}

                      <button className="ml-2 p-2 text-gray-400 hover:text-red-500">
                        <Heart className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">Tidak ada produk</h3>
                <p className="mt-2 text-sm text-gray-500">{searchTerm || selectedCategory ? "Tidak ada produk yang sesuai dengan pencarian atau filter Anda." : "Belum ada produk yang tersedia saat ini."}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
