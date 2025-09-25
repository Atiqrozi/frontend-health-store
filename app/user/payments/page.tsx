"use client";
import { useState, useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { ordersAPI, paymentsAPI } from "../../../lib/api";
import { CreditCard, Upload, FileText, CheckCircle, Clock, AlertCircle, Eye, Download, X } from "lucide-react";

interface Order {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  paymentStatus: "pending" | "paid" | "failed";
  createdAt: string;
  payment?: {
    _id: string;
    method: string;
    status: string;
    proofImageUrl?: string;
    verifiedAt?: string;
    verifiedBy?: string;
    notes?: string;
  };
}

interface PaymentProof {
  orderId: string;
  method: "bank_transfer" | "e_wallet" | "cash";
  proofImage: File | null;
  notes: string;
}

const PAYMENT_METHODS = [
  {
    id: "bank_transfer",
    name: "Transfer Bank",
    description: "BCA: 1234567890 (Health Store)",
    icon: "🏦",
  },
  {
    id: "e_wallet",
    name: "E-Wallet",
    description: "OVO/GoPay: 081234567890",
    icon: "📱",
  },
  {
    id: "cash",
    name: "Cash on Delivery",
    description: "Bayar saat barang diterima",
    icon: "💵",
  },
];

export default function PaymentPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);
  const [paymentData, setPaymentData] = useState<PaymentProof>({
    orderId: "",
    method: "bank_transfer",
    proofImage: null,
    notes: "",
  });
  const [imagePreview, setImagePreview] = useState<string>("");

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getMyOrders();
      const userOrders = response.data.orders || [];

      // Only show orders that need payment or have payment info
      const paymentRelevantOrders = userOrders.filter((order: Order) => order.paymentStatus !== "paid" || order.payment);

      setOrders(paymentRelevantOrders);
    } catch (err: any) {
      setError("Gagal memuat data pesanan");
      console.error("Fetch orders error:", err);
    } finally {
      setLoading(false);
    }
  };

  const openPaymentModal = (order: Order) => {
    setSelectedOrder(order);
    setPaymentData({
      orderId: order._id,
      method: "bank_transfer",
      proofImage: null,
      notes: "",
    });
    setImagePreview("");
    setShowPaymentModal(true);
  };

  const openProofModal = (order: Order) => {
    setSelectedOrder(order);
    setShowProofModal(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPaymentData({ ...paymentData, proofImage: file });

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paymentData.proofImage && paymentData.method !== "cash") {
      setError("Silakan upload bukti pembayaran");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("orderId", paymentData.orderId);
      formData.append("method", paymentData.method);
      formData.append("notes", paymentData.notes);

      if (paymentData.proofImage) {
        formData.append("proofImage", paymentData.proofImage);
      }

      await paymentsAPI.mockPayment(formData);

      fetchOrders();
      setShowPaymentModal(false);
      setError("");
    } catch (err: any) {
      setError("Gagal mengirim bukti pembayaran");
      console.error("Submit payment error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "failed":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getPaymentStatusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Sudah Dibayar";
      case "pending":
        return "Menunggu Verifikasi";
      case "failed":
        return "Pembayaran Ditolak";
      default:
        return "Belum Dibayar";
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <CreditCard className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
          <p className="text-gray-600">Silakan login terlebih dahulu.</p>
        </div>
      </div>
    );
  }

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data pembayaran...</p>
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
            <div className="flex items-center">
              <CreditCard className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Pembayaran</h1>
                <p className="mt-1 text-sm text-gray-600">Kelola pembayaran pesanan Anda</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

        {/* Payment Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-medium text-blue-900 mb-2">Cara Pembayaran</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PAYMENT_METHODS.map((method) => (
              <div key={method.id} className="bg-white rounded-lg p-4 border border-blue-200">
                <div className="flex items-center mb-2">
                  <span className="text-2xl mr-2">{method.icon}</span>
                  <h4 className="font-medium text-gray-900">{method.name}</h4>
                </div>
                <p className="text-sm text-gray-600">{method.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Pesanan yang Memerlukan Pembayaran</h2>
          </div>

          <div className="divide-y divide-gray-200">
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Tidak ada pesanan yang memerlukan pembayaran</p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order._id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">Pesanan #{order.orderNumber}</h3>
                      <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString("id-ID")}</p>
                      <p className="text-xl font-bold text-blue-600 mt-1">Rp {order.totalAmount.toLocaleString("id-ID")}</p>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Payment Status */}
                      <div className="text-right">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getPaymentStatusColor(order.paymentStatus)}`}>
                          {getPaymentStatusIcon(order.paymentStatus)}
                          <span className="ml-1">{getPaymentStatusLabel(order.paymentStatus)}</span>
                        </span>

                        {order.payment && (
                          <p className="text-xs text-gray-500 mt-1">
                            {order.payment.method === "bank_transfer" && "Transfer Bank"}
                            {order.payment.method === "e_wallet" && "E-Wallet"}
                            {order.payment.method === "cash" && "Cash on Delivery"}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2">
                        {order.paymentStatus === "pending" && !order.payment && (
                          <button onClick={() => openPaymentModal(order)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">
                            Bayar Sekarang
                          </button>
                        )}

                        {order.payment && (
                          <button onClick={() => openProofModal(order)} className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors duration-200 flex items-center">
                            <Eye className="h-4 w-4 mr-1" />
                            Lihat Bukti
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Payment Details */}
                  {order.payment && (
                    <div className="mt-4 bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Status Pembayaran</p>
                          <p className="text-sm text-gray-600">{getPaymentStatusLabel(order.payment.status)}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Metode Pembayaran</p>
                          <p className="text-sm text-gray-600">{PAYMENT_METHODS.find((m) => m.id === order.payment?.method)?.name}</p>
                        </div>
                        {order.payment.verifiedAt && (
                          <div>
                            <p className="text-sm font-medium text-gray-700">Diverifikasi</p>
                            <p className="text-sm text-gray-600">{new Date(order.payment.verifiedAt).toLocaleDateString("id-ID")}</p>
                          </div>
                        )}
                        {order.payment.notes && (
                          <div className="md:col-span-2">
                            <p className="text-sm font-medium text-gray-700">Catatan</p>
                            <p className="text-sm text-gray-600">{order.payment.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Konfirmasi Pembayaran - #{selectedOrder.orderNumber}</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="px-6 py-4 space-y-6">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">Total Pembayaran: Rp {selectedOrder.totalAmount.toLocaleString("id-ID")}</h4>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Metode Pembayaran</label>
                <div className="space-y-3">
                  {PAYMENT_METHODS.map((method) => (
                    <label key={method.id} className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="method"
                        value={method.id}
                        checked={paymentData.method === method.id}
                        onChange={(e) => setPaymentData({ ...paymentData, method: e.target.value as any })}
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <div className="ml-3">
                        <div className="flex items-center">
                          <span className="text-xl mr-2">{method.icon}</span>
                          <span className="font-medium text-gray-900">{method.name}</span>
                        </div>
                        <p className="text-sm text-gray-600">{method.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Upload Proof (not for COD) */}
              {paymentData.method !== "cash" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bukti Pembayaran *</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                    {imagePreview ? (
                      <div className="text-center">
                        <img src={imagePreview} alt="Preview" className="max-h-40 mx-auto mb-4 rounded-lg" />
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentData({ ...paymentData, proofImage: null });
                            setImagePreview("");
                          }}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Hapus gambar
                        </button>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-sm text-gray-600 mb-2">Upload bukti transfer atau pembayaran</p>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" id="proofImage" />
                        <label htmlFor="proofImage" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer transition-colors duration-200">
                          Pilih Gambar
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Catatan (Opsional)</label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Catatan tambahan tentang pembayaran..."
                  value={paymentData.notes}
                  onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setShowPaymentModal(false)} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                  Batal
                </button>
                <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors duration-200">
                  {loading ? "Mengirim..." : "Konfirmasi Pembayaran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Proof Modal */}
      {showProofModal && selectedOrder && selectedOrder.payment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Bukti Pembayaran - #{selectedOrder.orderNumber}</h3>
              <button onClick={() => setShowProofModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="px-6 py-4 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Status</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${getPaymentStatusColor(selectedOrder.payment.status)}`}>
                    {getPaymentStatusIcon(selectedOrder.payment.status)}
                    <span className="ml-1">{getPaymentStatusLabel(selectedOrder.payment.status)}</span>
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Metode</p>
                  <p className="text-sm text-gray-600">{PAYMENT_METHODS.find((m) => m.id === selectedOrder.payment?.method)?.name}</p>
                </div>
              </div>

              {selectedOrder.payment.proofImageUrl && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Bukti Pembayaran</p>
                  <img src={selectedOrder.payment.proofImageUrl} alt="Bukti Pembayaran" className="w-full max-h-80 object-contain border border-gray-300 rounded-lg" />
                </div>
              )}

              {selectedOrder.payment.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Catatan</p>
                  <p className="text-sm text-gray-600">{selectedOrder.payment.notes}</p>
                </div>
              )}

              {selectedOrder.payment.verifiedAt && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-green-800">Pembayaran Diverifikasi</p>
                  <p className="text-sm text-green-600">Pada: {new Date(selectedOrder.payment.verifiedAt).toLocaleString("id-ID")}</p>
                  {selectedOrder.payment.verifiedBy && <p className="text-sm text-green-600">Oleh: {selectedOrder.payment.verifiedBy}</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
