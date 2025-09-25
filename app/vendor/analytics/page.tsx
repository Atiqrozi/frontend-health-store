"use client";
import { useState, useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { vendorAnalyticsAPI } from "../../../lib/api";
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Package, Users, Star, AlertTriangle, BarChart3, Calendar, RefreshCw } from "lucide-react";

interface AnalyticsData {
  revenue: {
    total: number;
    monthly: number;
    yearly: number;
    growth: number;
  };
  orders: {
    total: number;
    monthly: number;
    pending: number;
    completed: number;
  };
  products: {
    totalSold: number;
    topSelling: any[];
    lowStock: any[];
    totalProducts: number;
  };
  trends: any[];
  customers: {
    total: number;
    topCustomers: any[];
  };
}

export default function VendorAnalyticsPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "vendor") {
      window.location.href = "/auth/login";
      return;
    }

    fetchAnalytics();
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await vendorAnalyticsAPI.getAnalytics();
      setAnalytics(response.data);
    } catch (err: any) {
      console.error("Fetch analytics error:", err);
      setError("Gagal memuat data analytics");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== "vendor") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-16 w-16 text-red-500 mx-auto mb-4" />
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
          <p className="text-gray-600">Memuat analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Data Tidak Tersedia</h1>
          <p className="text-gray-600 mb-4">Gagal memuat data analytics.</p>
          <button onClick={fetchAnalytics} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <BarChart3 className="h-8 w-8 text-blue-600 mr-3" />
                Analytics Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-600">Analisis mendalam performa toko Anda</p>
            </div>

            <button onClick={fetchAnalytics} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </button>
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

        {/* Revenue Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.revenue.total)}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenue Bulanan</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.revenue.monthly)}</p>
                <div className="flex items-center mt-1">
                  {analytics.revenue.growth >= 0 ? <TrendingUp className="h-4 w-4 text-green-500 mr-1" /> : <TrendingDown className="h-4 w-4 text-red-500 mr-1" />}
                  <span className={`text-sm ${analytics.revenue.growth >= 0 ? "text-green-600" : "text-red-600"}`}>{formatPercentage(analytics.revenue.growth)}</span>
                </div>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Pesanan</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.orders.total}</p>
                <p className="text-sm text-gray-500">
                  {analytics.orders.pending} pending, {analytics.orders.completed} selesai
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <ShoppingBag className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Produk Terjual</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.products.totalSold}</p>
                <p className="text-sm text-gray-500">{analytics.customers.total} pelanggan</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <Package className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Top Selling Products */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Star className="h-5 w-5 text-yellow-500 mr-2" />
              Produk Terlaris
            </h3>
            <div className="space-y-4">
              {analytics.products.topSelling.slice(0, 5).map((product, index) => (
                <div key={product._id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-blue-100 text-blue-800 rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium mr-3">{index + 1}</div>
                    <div>
                      <p className="font-medium text-gray-900">{product.productInfo.name}</p>
                      <p className="text-sm text-gray-500">{product.totalSold} terjual</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(product.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Customers */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 text-blue-500 mr-2" />
              Pelanggan Terbaik
            </h3>
            <div className="space-y-4">
              {analytics.customers.topCustomers.slice(0, 5).map((customer, index) => (
                <div key={customer._id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-green-100 text-green-800 rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium mr-3">{index + 1}</div>
                    <div>
                      <p className="font-medium text-gray-900">{customer.userInfo.name}</p>
                      <p className="text-sm text-gray-500">{customer.orderCount} pesanan</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(customer.totalSpent)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Low Stock Alert */}
        {analytics.products.lowStock.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
              Peringatan Stok Rendah
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.products.lowStock.map((product) => (
                <div key={product._id} className="border border-red-200 bg-red-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900">{product.name}</h4>
                  <p className="text-sm text-red-600">Stok: {product.stock}</p>
                  <p className="text-sm text-gray-600">{formatCurrency(product.price)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Revenue Trends Chart Placeholder */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 text-blue-500 mr-2" />
            Trend Revenue
          </h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Grafik trend revenue akan ditampilkan di sini</p>
              <p className="text-sm text-gray-400">Data tersedia: {analytics.trends.length} periode</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
