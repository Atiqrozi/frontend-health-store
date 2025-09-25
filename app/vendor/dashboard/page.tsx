"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../../hooks/useAuth";
import { productsAPI, ordersAPI, vendorsAPI } from "../../../lib/api";
import { Package, ShoppingBag, TrendingUp, DollarSign, Plus, Eye, Edit, Trash2, Clock, CheckCircle, XCircle, AlertCircle, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

interface VendorStats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  isApproved: boolean;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  items: Array<{
    product: {
      name: string;
      price: number;
    };
    quantity: number;
  }>;
  totalAmount: number;
  status: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
}

export default function VendorDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [vendorStatus, setVendorStatus] = useState<"pending" | "approved" | "rejected">("pending");

  useEffect(() => {
    if (user?.role === "vendor" || user?.vendor) {
      console.log("User data:", user);
      console.log("Vendor data:", user?.vendor);

      // Set initial status based on vendor data
      if (user?.vendor?.isApproved === true) {
        console.log("Vendor is approved, setting status to approved");
        setVendorStatus("approved");
        setLoading(false);
      } else if (user?.vendor?.isApproved === false) {
        console.log("Vendor is not approved, setting status to pending");
        setVendorStatus("pending");
        setLoading(false);
      } else {
        console.log("No vendor data or unclear status, fetching from server");
        fetchVendorData();
      }
    } else {
      // If user doesn't have vendor role or vendor data, check if they have vendor application
      fetchVendorData();
    }
  }, [user]);

  const fetchVendorData = async () => {
    try {
      setLoading(true);
      console.log("Fetching vendor data for user:", user?.id);

      let vendorData = null;
      let isApproved = false;
      let vendorId = "";

      // Try to fetch vendor data from server
      try {
        console.log("Fetching vendor profile using /vendors/profile/me endpoint");
        const response = await vendorsAPI.getMyProfile();
        vendorData = response.data;

        if (vendorData) {
          isApproved = vendorData.isApproved;
          vendorId = vendorData._id;

          // Update localStorage with fresh vendor data
          const updatedUser = {
            ...user,
            vendor: {
              id: vendorData._id,
              userId: vendorData.userId,
              storeName: vendorData.storeName,
              businessAddress: vendorData.businessAddress,
              description: vendorData.description,
              documents: vendorData.documents,
              isApproved: vendorData.isApproved,
              createdAt: vendorData.createdAt,
              updatedAt: vendorData.updatedAt,
            },
          };
          localStorage.setItem("user", JSON.stringify(updatedUser));
          console.log("Updated localStorage with vendor data:", updatedUser.vendor);
        }
      } catch (error) {
        console.error("Error fetching vendor data:", error);
        // Use cached data as fallback
        isApproved = user?.vendor?.isApproved || false;
        vendorId = user?.vendor?.id || "";
      }

      console.log("Final vendor status - isApproved:", isApproved, "vendorId:", vendorId);
      setVendorStatus(isApproved ? "approved" : "pending");

      if (!isApproved) {
        console.log("Vendor not approved, stopping here");
        setLoading(false);
        return;
      }

      console.log("Vendor approved, fetching dashboard data with vendorId:", vendorId); // If approved, fetch dashboard data
      const [productsRes, ordersRes] = await Promise.all([productsAPI.getAll({ vendorId }), ordersAPI.getByVendor(vendorId)]);

      const vendorProducts = productsRes.data.products || [];
      const vendorOrders = ordersRes.data.orders || [];

      const dashboardStats: VendorStats = {
        totalProducts: vendorProducts.length,
        totalOrders: vendorOrders.length,
        pendingOrders: vendorOrders.filter((o: any) => o.status === "pending").length,
        completedOrders: vendorOrders.filter((o: any) => o.status === "completed").length,
        totalRevenue: vendorOrders.filter((o: any) => o.status === "completed").reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0),
        isApproved: true,
      };

      setStats(dashboardStats);
      setProducts(vendorProducts.slice(0, 5)); // Show latest 5 products
      setRecentOrders(vendorOrders.slice(0, 5)); // Show latest 5 orders
    } catch (err: any) {
      console.error("Vendor dashboard data fetch error:", err);
      setError("Gagal memuat data dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/auth/login");
    } catch (err: any) {
      console.error("Logout error:", err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  // Allow access if user is vendor OR has vendor application
  if (user?.role !== "vendor" && !user?.vendor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
          <p className="text-gray-600">Anda tidak memiliki akses ke halaman vendor atau tidak memiliki aplikasi vendor.</p>
          <Link href="/auth/register-vendor" className="mt-4 inline-block text-blue-600 hover:text-blue-700">
            Daftar sebagai Vendor
          </Link>
        </div>
      </div>
    );
  }

  // Show pending approval screen
  if (vendorStatus === "pending") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow p-8 text-center">
          <AlertCircle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Menunggu Persetujuan</h1>
          <p className="text-gray-600 mb-6">Akun vendor Anda sedang dalam proses persetujuan oleh admin. Silakan tunggu konfirmasi lebih lanjut.</p>

          {/* Debug Info */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 text-xs text-left">
            <strong>Debug Info:</strong>
            <br />
            User ID: {user?.id}
            <br />
            User Role: {user?.role}
            <br />
            Vendor ID: {user?.vendor?.id || "Tidak ada"}
            <br />
            Vendor Approved: {user?.vendor?.isApproved ? "Ya" : "Tidak"}
          </div>

          <div className="space-y-3">
            <button onClick={fetchVendorData} className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">
              Perbarui Status
            </button>
            <button
              onClick={() => {
                console.log("Force approving vendor...");
                setVendorStatus("approved");
              }}
              className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              Force Approve (Debug)
            </button>
            <button onClick={handleLogout} className="w-full bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors duration-200">
              Logout
            </button>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
            <p className="text-yellow-700 text-sm">Proses persetujuan biasanya memakan waktu 1-2 hari kerja. Anda akan mendapat notifikasi setelah akun disetujui.</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            {/* Breadcrumb */}
            <nav className="text-sm text-gray-600 mb-4">
              <Link href="/vendor/dashboard" className="text-blue-600 hover:text-blue-700">
                Dashboard
              </Link>
            </nav>
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard Vendor</h1>
                <p className="mt-1 text-sm text-gray-600">
                  Selamat datang, {user?.name} - {user?.vendor?.storeName}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <button onClick={fetchVendorData} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">
                  Refresh Data
                </button>
                <button onClick={handleLogout} className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Produk</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalProducts || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <ShoppingBag className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Pesanan</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalOrders || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pesanan Pending</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.pendingOrders || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Pendapatan</p>
                <p className="text-2xl font-bold text-gray-900">Rp {(stats?.totalRevenue || 0).toLocaleString("id-ID")}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Products */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Produk Terbaru</h2>
              <Link href="/vendor/products" className="flex items-center text-blue-600 hover:text-blue-700">
                <Plus className="h-5 w-5 mr-1" />
                Tambah Produk
              </Link>
            </div>
            <div className="p-6">
              {products.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Belum ada produk</p>
                  <Link href="/vendor/products" className="mt-2 text-blue-600 hover:text-blue-700">
                    Tambah produk pertama Anda
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {products.map((product) => (
                    <div key={product._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div>
                        <h3 className="font-medium text-gray-900">{product.name}</h3>
                        <p className="text-sm text-gray-600">
                          Rp {product.price.toLocaleString("id-ID")} • Stok: {product.stock}
                        </p>
                        <p className="text-xs text-gray-500">{product.category}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {product.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Pesanan Terbaru</h2>
            </div>
            <div className="p-6">
              {recentOrders.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Belum ada pesanan</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div>
                        <h3 className="font-medium text-gray-900">#{order.orderNumber}</h3>
                        <p className="text-sm text-gray-600">
                          {order.user.name} • Rp {order.totalAmount.toLocaleString("id-ID")}
                        </p>
                        <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString("id-ID")}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            order.status === "completed" ? "bg-green-100 text-green-800" : order.status === "pending" ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {order.status === "completed" && <CheckCircle className="h-3 w-3 mr-1" />}
                          {order.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                          {order.status === "completed" ? "Selesai" : order.status === "pending" ? "Pending" : order.status}
                        </span>
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Manajemen Produk</h3>
            <div className="space-y-2">
              <Link href="/vendor/products" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Tambah Produk Baru
              </Link>
              <Link href="/vendor/products" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Kelola Semua Produk
              </Link>
              <Link href="/vendor/products" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Update Stok
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Manajemen Pesanan</h3>
            <div className="space-y-2">
              <Link href="/vendor/orders" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Lihat Semua Pesanan
              </Link>
              <Link href="/vendor/orders" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Pesanan Pending ({stats?.pendingOrders || 0})
              </Link>
              <Link href="/vendor/orders" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Riwayat Pesanan
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Laporan & Analisis</h3>
            <div className="space-y-2">
              <Link href="/vendor/analytics" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Dashboard Analytics
              </Link>
              <Link href="/vendor/analytics" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Laporan Penjualan
              </Link>
              <Link href="/vendor/analytics" className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                Analisis Produk
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
