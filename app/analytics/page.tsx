"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../hooks/useAuth";
import { adminAPI } from "../../lib/api";
import { BarChart3, TrendingUp, Users, ShoppingCart, Package, DollarSign, Calendar, Download, Filter, RefreshCw, ArrowUp, ArrowDown, Eye, ArrowLeft, PieChart, Activity, Target } from "lucide-react";

interface AnalyticsData {
  overview: {
    totalRevenue: number;
    totalOrders: number;
    totalUsers: number;
    totalProducts: number;
    revenueGrowth: number;
    ordersGrowth: number;
    usersGrowth: number;
    productsGrowth: number;
  };
  revenueChart: Array<{
    month: string;
    revenue: number;
    orders: number;
  }>;
  topProducts: Array<{
    id: string;
    name: string;
    sales: number;
    revenue: number;
    category: string;
  }>;
  userStats: {
    newUsers: number;
    activeUsers: number;
    userRetention: number;
    averageOrderValue: number;
  };
  categoryPerformance: Array<{
    category: string;
    sales: number;
    revenue: number;
    percentage: number;
  }>;
  recentActivity: Array<{
    type: string;
    message: string;
    time: string;
    amount?: number;
  }>;
}

export default function AnalyticsDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dateRange, setDateRange] = useState("30d");
  const [refreshing, setRefreshing] = useState(false);

  // Check access permissions
  const hasAccess = user && (user.role === "admin" || user.role === "vendor");

  useEffect(() => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }

    if (!hasAccess) {
      return;
    }

    fetchAnalytics();
  }, [user, dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      // Fetch real analytics data from backend
      const response = await adminAPI.getEnhancedAnalytics();
      const data = response.data;

      // Transform backend data to match frontend interface
      const transformedData: AnalyticsData = {
        overview: {
          totalRevenue: data.revenue?.total || 0,
          totalOrders: data.systemHealth?.totalOrders || 0,
          totalUsers: data.users?.total || 0,
          totalProducts: data.systemHealth?.totalProducts || 0,
          revenueGrowth: data.revenue?.growth || 0,
          ordersGrowth: 8.3, // Mock for now
          usersGrowth: 15.2, // Mock for now
          productsGrowth: 4.1, // Mock for now
        },
        revenueChart:
          data.revenue?.dailyTrends?.map((trend: any, index: number) => ({
            month: `Day ${index + 1}`,
            revenue: trend.revenue || 0,
            orders: trend.orders || 0,
          })) || [],
        topProducts:
          data.products?.popular?.map((product: any) => ({
            id: product._id,
            name: product.productInfo?.name || "Unknown Product",
            sales: product.totalSold || 0,
            revenue: product.revenue || 0,
            category: product.productInfo?.category || "Unknown",
          })) || [],
        userStats: {
          newUsers: data.users?.newThisMonth || 0,
          activeUsers: data.users?.active || 0,
          userRetention: 73.5, // Mock
          averageOrderValue: 98500, // Mock
        },
        categoryPerformance:
          data.products?.categories?.map((cat: any) => ({
            category: cat._id || "Unknown",
            sales: cat.totalSold || 0,
            revenue: cat.revenue || 0,
            percentage: data.revenue?.total ? (cat.revenue / data.revenue.total) * 100 : 0,
          })) || [],
        recentActivity: [
          { type: "sale", message: "Pesanan baru dari John Doe", time: "2 menit lalu", amount: 150000 },
          { type: "user", message: "Pengguna baru mendaftar", time: "5 menit lalu" },
          { type: "sale", message: "Pembayaran dikonfirmasi", time: "8 menit lalu", amount: 275000 },
          { type: "product", message: "Stok produk rendah terdeteksi", time: "15 menit lalu" },
          { type: "sale", message: "Pesanan dari vendor", time: "22 menit lalu", amount: 420000 },
        ],
      };

      setAnalytics(transformedData);
      setError("");
    } catch (err: any) {
      console.error("Failed to fetch analytics:", err);

      // Fallback to mock data if API fails
      const mockData: AnalyticsData = {
        overview: {
          totalRevenue: 125480000,
          totalOrders: 1247,
          totalUsers: 3892,
          totalProducts: 156,
          revenueGrowth: 12.5,
          ordersGrowth: 8.3,
          usersGrowth: 15.2,
          productsGrowth: 4.1,
        },
        revenueChart: [
          { month: "Jan", revenue: 8500000, orders: 85 },
          { month: "Feb", revenue: 9200000, orders: 92 },
          { month: "Mar", revenue: 11800000, orders: 118 },
          { month: "Apr", revenue: 10300000, orders: 103 },
          { month: "May", revenue: 13200000, orders: 132 },
          { month: "Jun", revenue: 15600000, orders: 156 },
          { month: "Jul", revenue: 14100000, orders: 141 },
          { month: "Aug", revenue: 16800000, orders: 168 },
          { month: "Sep", revenue: 12900000, orders: 129 },
          { month: "Oct", revenue: 18200000, orders: 182 },
          { month: "Nov", revenue: 16700000, orders: 167 },
          { month: "Dec", revenue: 19200000, orders: 192 },
        ],
        topProducts: [
          { id: "1", name: "Vitamin C 1000mg", sales: 234, revenue: 11700000, category: "Vitamin" },
          { id: "2", name: "Protein Whey Gold", sales: 187, revenue: 18700000, category: "Suplemen" },
          { id: "3", name: "Omega 3 Fish Oil", sales: 156, revenue: 7800000, category: "Suplemen" },
          { id: "4", name: "Multivitamin Complete", sales: 142, revenue: 8520000, category: "Vitamin" },
          { id: "5", name: "Probiotics Advanced", sales: 128, revenue: 6400000, category: "Kesehatan" },
        ],
        userStats: {
          newUsers: 312,
          activeUsers: 2847,
          userRetention: 73.5,
          averageOrderValue: 98500,
        },
        categoryPerformance: [
          { category: "Suplemen", sales: 524, revenue: 52400000, percentage: 41.8 },
          { category: "Vitamin", sales: 387, revenue: 29025000, percentage: 23.1 },
          { category: "Kesehatan", sales: 298, revenue: 23840000, percentage: 19.0 },
          { category: "Kecantikan", sales: 156, revenue: 12480000, percentage: 9.9 },
          { category: "Fitness", sales: 89, revenue: 7735000, percentage: 6.2 },
        ],
        recentActivity: [
          { type: "sale", message: "Pesanan baru dari John Doe", time: "2 menit lalu", amount: 150000 },
          { type: "user", message: "Pengguna baru mendaftar", time: "5 menit lalu" },
          { type: "sale", message: "Pembayaran dikonfirmasi", time: "8 menit lalu", amount: 275000 },
          { type: "product", message: "Stok produk Vitamin C hampir habis", time: "15 menit lalu" },
          { type: "sale", message: "Pesanan dari vendor ABC", time: "22 menit lalu", amount: 420000 },
        ],
      };

      setAnalytics(mockData);
      setError("Menggunakan data contoh - API tidak tersedia");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAnalytics();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("id-ID").format(num);
  };

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) return <ArrowUp className="h-4 w-4 text-green-500" />;
    if (growth < 0) return <ArrowDown className="h-4 w-4 text-red-500" />;
    return null;
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return "text-green-600";
    if (growth < 0) return "text-red-600";
    return "text-gray-600";
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
          <p className="text-gray-600">Anda tidak memiliki akses ke dashboard analytics.</p>
          <Link href={user.role === "user" ? "/user/dashboard" : "/"} className="mt-4 inline-flex items-center text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (loading && !analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data analytics...</p>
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
              <Link href={user.role === "admin" ? "/admin/dashboard" : "/vendor/dashboard"} className="text-blue-600 hover:text-blue-700 flex items-center">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Kembali ke Dashboard
              </Link>
            </nav>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                <p className="mt-1 text-sm text-gray-600">Monitor performa bisnis dan analisa data penjualan</p>
              </div>

              <div className="flex items-center space-x-3 mt-4 sm:mt-0">
                {/* Date Range Filter */}
                <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="7d">7 Hari Terakhir</option>
                  <option value="30d">30 Hari Terakhir</option>
                  <option value="90d">90 Hari Terakhir</option>
                  <option value="1y">1 Tahun Terakhir</option>
                </select>

                <button onClick={handleRefresh} disabled={refreshing} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors duration-200 flex items-center">
                  <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
                  Refresh
                </button>

                <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

        {analytics && (
          <div className="space-y-8">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.overview.totalRevenue)}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  {getGrowthIcon(analytics.overview.revenueGrowth)}
                  <span className={`ml-1 text-sm font-medium ${getGrowthColor(analytics.overview.revenueGrowth)}`}>{Math.abs(analytics.overview.revenueGrowth)}% dari bulan lalu</span>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(analytics.overview.totalOrders)}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <ShoppingCart className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  {getGrowthIcon(analytics.overview.ordersGrowth)}
                  <span className={`ml-1 text-sm font-medium ${getGrowthColor(analytics.overview.ordersGrowth)}`}>{Math.abs(analytics.overview.ordersGrowth)}% dari bulan lalu</span>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(analytics.overview.totalUsers)}</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  {getGrowthIcon(analytics.overview.usersGrowth)}
                  <span className={`ml-1 text-sm font-medium ${getGrowthColor(analytics.overview.usersGrowth)}`}>{Math.abs(analytics.overview.usersGrowth)}% dari bulan lalu</span>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Products</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(analytics.overview.totalProducts)}</p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-full">
                    <Package className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  {getGrowthIcon(analytics.overview.productsGrowth)}
                  <span className={`ml-1 text-sm font-medium ${getGrowthColor(analytics.overview.productsGrowth)}`}>{Math.abs(analytics.overview.productsGrowth)}% dari bulan lalu</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Revenue Chart */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">Revenue Overview</h3>
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {analytics.revenueChart.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <span className="text-sm font-medium text-gray-900 w-8">{item.month}</span>
                          <div className="flex-1">
                            <div className="bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{
                                  width: `${(item.revenue / Math.max(...analytics.revenueChart.map((i) => i.revenue))) * 100}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">{formatCurrency(item.revenue)}</p>
                          <p className="text-xs text-gray-500">{item.orders} orders</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Products */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Top Products</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {analytics.topProducts.map((product, index) => (
                      <div key={product.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">#{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">{formatCurrency(product.revenue)}</p>
                          <p className="text-xs text-gray-500">{product.sales} sales</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Category Performance */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">Category Performance</h3>
                    <PieChart className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {analytics.categoryPerformance.map((category, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">{category.category}</span>
                          <span className="text-sm text-gray-500">{category.percentage}%</span>
                        </div>
                        <div className="bg-gray-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full" style={{ width: `${category.percentage}%` }}></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{category.sales} sales</span>
                          <span>{formatCurrency(category.revenue)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
                    <Activity className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {analytics.recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div
                          className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${activity.type === "sale" ? "bg-green-500" : activity.type === "user" ? "bg-blue-500" : activity.type === "product" ? "bg-orange-500" : "bg-gray-500"}`}
                        ></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900">{activity.message}</p>
                          {activity.amount && <p className="text-sm font-medium text-green-600">{formatCurrency(activity.amount)}</p>}
                          <p className="text-xs text-gray-500">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* User Statistics */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">User Statistics</h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{formatNumber(analytics.userStats.newUsers)}</div>
                    <div className="text-sm text-gray-600 mt-1">New Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{formatNumber(analytics.userStats.activeUsers)}</div>
                    <div className="text-sm text-gray-600 mt-1">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{analytics.userStats.userRetention}%</div>
                    <div className="text-sm text-gray-600 mt-1">User Retention</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">{formatCurrency(analytics.userStats.averageOrderValue)}</div>
                    <div className="text-sm text-gray-600 mt-1">Avg. Order Value</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
