"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../hooks/useAuth";
import { ordersAPI } from "../../lib/api";
import { Package, Search, Truck, CheckCircle, Clock, AlertCircle, MapPin, Calendar, User, Phone, ArrowLeft, ExternalLink, Copy, Check } from "lucide-react";

interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  qty: number;
  subtotal: number;
  vendorId: string;
}

interface ShippingAddress {
  recipient: string;
  phone: string;
  address: string;
  postalCode: string;
}

interface OrderHistory {
  status: string;
  timestamp: string;
}

interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus: "pending" | "diproses" | "dikirim" | "selesai" | "dibatalkan";
  courier?: string;
  trackingNumber?: string;
  history: OrderHistory[];
  total: number;
  createdAt: string;
  updatedAt: string;
}

export default function ShipmentTrackingPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [copiedTrackingNumber, setCopiedTrackingNumber] = useState("");

  useEffect(() => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }
    fetchOrders();
  }, [user]);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getMyOrders();
      const ordersList = response.data.orders || [];
      setOrders(ordersList);
      setError("");
    } catch (err: any) {
      console.error("Failed to fetch orders:", err);
      setError("Gagal memuat data pesanan");
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = orders;

    // Filter by search term (order ID or tracking number)
    if (searchTerm) {
      filtered = filtered.filter((order) => order._id.toLowerCase().includes(searchTerm.toLowerCase()) || (order.trackingNumber && order.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase())));
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.orderStatus === statusFilter);
    }

    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setFilteredOrders(filtered);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case "diproses":
        return <Package className="h-5 w-5 text-blue-500" />;
      case "dikirim":
        return <Truck className="h-5 w-5 text-purple-500" />;
      case "selesai":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "dibatalkan":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Package className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Menunggu";
      case "diproses":
        return "Diproses";
      case "dikirim":
        return "Dikirim";
      case "selesai":
        return "Selesai";
      case "dibatalkan":
        return "Dibatalkan";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "diproses":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "dikirim":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "selesai":
        return "bg-green-100 text-green-800 border-green-200";
      case "dibatalkan":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(amount);
  };

  const copyTrackingNumber = (trackingNumber: string) => {
    navigator.clipboard.writeText(trackingNumber);
    setCopiedTrackingNumber(trackingNumber);
    setTimeout(() => setCopiedTrackingNumber(""), 2000);
  };

  const openTrackingModal = (order: Order) => {
    setSelectedOrder(order);
    setShowTrackingModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data pengiriman...</p>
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
              <Link href="/user/dashboard" className="text-blue-600 hover:text-blue-700 flex items-center">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Kembali ke Dashboard
              </Link>
            </nav>

            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                  <Package className="h-8 w-8 mr-3 text-blue-600" />
                  Lacak Pengiriman
                </h1>
                <p className="mt-1 text-sm text-gray-600">Pantau status pengiriman pesanan Anda</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari berdasarkan ID pesanan atau nomor resi..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">Semua Status</option>
                <option value="pending">Menunggu</option>
                <option value="diproses">Diproses</option>
                <option value="dikirim">Dikirim</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </select>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">{searchTerm || statusFilter !== "all" ? "Tidak ada pesanan yang sesuai filter" : "Belum ada pesanan"}</h3>
              <p className="text-gray-600">{searchTerm || statusFilter !== "all" ? "Coba ubah filter atau kata kunci pencarian" : "Pesanan Anda akan muncul di sini"}</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order._id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow duration-200">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Pesanan #{order._id.slice(-8).toUpperCase()}</h3>
                      <p className="text-sm text-gray-500">Dibuat: {formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.orderStatus)}`}>
                        {getStatusIcon(order.orderStatus)}
                        <span className="ml-2">{getStatusLabel(order.orderStatus)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Item Pesanan:</h4>
                    <div className="space-y-1">
                      {order.items.slice(0, 2).map((item, index) => (
                        <div key={index} className="text-sm text-gray-600">
                          {item.name} x {item.qty}
                        </div>
                      ))}
                      {order.items.length > 2 && <div className="text-sm text-gray-500">+{order.items.length - 2} item lainnya</div>}
                    </div>
                  </div>

                  {/* Shipping Info */}
                  {order.trackingNumber && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-900">Kurir: {order.courier}</p>
                          <p className="text-sm text-blue-700">Nomor Resi: {order.trackingNumber}</p>
                        </div>
                        <button onClick={() => copyTrackingNumber(order.trackingNumber!)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200" title="Salin nomor resi">
                          {copiedTrackingNumber === order.trackingNumber ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="text-lg font-semibold text-gray-900">Total: {formatCurrency(order.total)}</div>
                    <button onClick={() => openTrackingModal(order)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Lihat Detail
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Tracking Detail Modal */}
      {showTrackingModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Detail Pengiriman</h2>
                <button onClick={() => setShowTrackingModal(false)} className="text-gray-400 hover:text-gray-600">
                  ×
                </button>
              </div>

              {/* Order Info */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Pesanan #{selectedOrder._id.slice(-8).toUpperCase()}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Tanggal Pesanan:</span>
                    <p className="font-medium">{formatDate(selectedOrder.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Total:</span>
                    <p className="font-medium">{formatCurrency(selectedOrder.total)}</p>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Alamat Pengiriman
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center mb-2">
                    <User className="h-4 w-4 text-gray-500 mr-2" />
                    <span className="font-medium">{selectedOrder.shippingAddress.recipient}</span>
                  </div>
                  <div className="flex items-center mb-2">
                    <Phone className="h-4 w-4 text-gray-500 mr-2" />
                    <span>{selectedOrder.shippingAddress.phone}</span>
                  </div>
                  <p className="text-gray-700">{selectedOrder.shippingAddress.address}</p>
                  <p className="text-gray-700">Kode Pos: {selectedOrder.shippingAddress.postalCode}</p>
                </div>
              </div>

              {/* Courier Info */}
              {selectedOrder.courier && selectedOrder.trackingNumber && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <Truck className="h-5 w-5 mr-2" />
                    Informasi Pengiriman
                  </h3>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-blue-900">Kurir: {selectedOrder.courier}</p>
                        <p className="text-blue-700">Nomor Resi: {selectedOrder.trackingNumber}</p>
                      </div>
                      <button onClick={() => copyTrackingNumber(selectedOrder.trackingNumber!)} className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center">
                        {copiedTrackingNumber === selectedOrder.trackingNumber ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4 mr-1" />}
                        {copiedTrackingNumber === selectedOrder.trackingNumber ? "Tersalin!" : "Salin"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Order History Timeline */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Riwayat Pesanan
                </h3>
                <div className="space-y-3">
                  {selectedOrder.history.length > 0 ? (
                    selectedOrder.history
                      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                      .map((historyItem, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <div className="flex-shrink-0">{getStatusIcon(historyItem.status)}</div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{getStatusLabel(historyItem.status)}</p>
                            <p className="text-sm text-gray-500">{formatDate(historyItem.timestamp)}</p>
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">Belum ada riwayat status</div>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Item Pesanan</h3>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                      <div>
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-500">SKU: {item.sku}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {item.qty} x {formatCurrency(item.price)}
                        </p>
                        <p className="text-sm text-gray-500">{formatCurrency(item.subtotal)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center text-lg font-semibold">
                    <span>Total:</span>
                    <span>{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
