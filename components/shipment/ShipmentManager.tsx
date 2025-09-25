"use client";
import { useState, useEffect } from "react";
import { shipmentAPI } from "../../lib/api";
import { Package, Truck, CheckCircle, Clock, AlertCircle, Edit3, Save, X, ExternalLink } from "lucide-react";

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
  total: number;
  createdAt: string;
  updatedAt: string;
}

interface ShipmentUpdateData {
  status: string;
  courier?: string;
  trackingNumber?: string;
}

interface Props {
  order: Order;
  onUpdate: (updatedOrder: Order) => void;
  userRole: "admin" | "vendor";
  vendorId?: string;
}

export default function ShipmentManager({ order, onUpdate, userRole, vendorId }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updateData, setUpdateData] = useState<ShipmentUpdateData>({
    status: order.orderStatus,
    courier: order.courier || "",
    trackingNumber: order.trackingNumber || "",
  });

  // Check if current user can update this order
  const canUpdate = () => {
    if (userRole === "admin") return true;
    if (userRole === "vendor") {
      return order.items.some((item) => item.vendorId === vendorId);
    }
    return false;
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

  const handleUpdateShipment = async () => {
    if (!canUpdate()) {
      setError("Anda tidak memiliki izin untuk memperbarui pesanan ini");
      return;
    }

    // Validate required fields for "dikirim" status
    if (updateData.status === "dikirim" && (!updateData.courier || !updateData.trackingNumber)) {
      setError("Kurir dan nomor resi wajib diisi untuk status 'Dikirim'");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Call the shipment update API
      const response = await shipmentAPI.updateStatus(order._id, updateData);

      // Update local state with new order data
      onUpdate(response.data.order);
      setIsEditing(false);

      // Show success notification
      const successNotification = document.createElement("div");
      successNotification.className = "fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50";
      successNotification.textContent = "Status pengiriman berhasil diperbarui";
      document.body.appendChild(successNotification);

      setTimeout(() => {
        document.body.removeChild(successNotification);
      }, 3000);
    } catch (err: any) {
      console.error("Failed to update shipment:", err);
      setError(err.response?.data?.message || "Gagal memperbarui status pengiriman");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setUpdateData({
      status: order.orderStatus,
      courier: order.courier || "",
      trackingNumber: order.trackingNumber || "",
    });
    setError("");
    setIsEditing(false);
  };

  const getAvailableStatuses = () => {
    const currentStatus = order.orderStatus;
    const allStatuses = [
      { value: "pending", label: "Menunggu" },
      { value: "diproses", label: "Diproses" },
      { value: "dikirim", label: "Dikirim" },
      { value: "selesai", label: "Selesai" },
      { value: "dibatalkan", label: "Dibatalkan" },
    ];

    // Define allowed transitions
    const transitions = {
      pending: ["diproses", "dibatalkan"],
      diproses: ["dikirim", "dibatalkan"],
      dikirim: ["selesai"],
      selesai: [],
      dibatalkan: [],
    };

    // Return current status + allowed transitions
    const allowedStatuses = [currentStatus, ...(transitions[currentStatus as keyof typeof transitions] || [])];
    return allStatuses.filter((status) => allowedStatuses.includes(status.value));
  };

  const courierOptions = ["JNE", "JNT", "Pos Indonesia", "TIKI", "SiCepat", "Ninja Express", "Anteraja", "Lion Parcel", "Wahana", "SAP Express"];

  if (!canUpdate()) {
    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {getStatusIcon(order.orderStatus)}
            <div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.orderStatus)}`}>{getStatusLabel(order.orderStatus)}</span>
              {order.courier && order.trackingNumber && (
                <div className="mt-1 text-sm text-gray-600">
                  {order.courier} - {order.trackingNumber}
                </div>
              )}
            </div>
          </div>
          <div className="text-sm text-gray-500">Tidak dapat memperbarui pesanan ini</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Manajemen Pengiriman</h3>
          <p className="text-sm text-gray-600">
            Pesanan #{order._id.slice(-8).toUpperCase()} • {formatDate(order.createdAt)}
          </p>
        </div>
        {!isEditing && (
          <button onClick={() => setIsEditing(true)} className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center text-sm">
            <Edit3 className="h-4 w-4 mr-1" />
            Edit Status
          </button>
        )}
      </div>

      {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

      {!isEditing ? (
        // Display Mode
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            {getStatusIcon(order.orderStatus)}
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.orderStatus)}`}>{getStatusLabel(order.orderStatus)}</span>
          </div>

          {order.courier && order.trackingNumber && (
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Kurir:</span>
                  <p className="font-medium">{order.courier}</p>
                </div>
                <div>
                  <span className="text-gray-600">Nomor Resi:</span>
                  <p className="font-medium">{order.trackingNumber}</p>
                </div>
              </div>
            </div>
          )}

          <div className="text-sm text-gray-600">
            <p>
              <span className="font-medium">Total:</span> {formatCurrency(order.total)}
            </p>
            <p>
              <span className="font-medium">Alamat:</span> {order.shippingAddress.address}
            </p>
          </div>
        </div>
      ) : (
        // Edit Mode
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status Pesanan</label>
            <select
              value={updateData.status}
              onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {getAvailableStatuses().map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {updateData.status === "dikirim" && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kurir <span className="text-red-500">*</span>
                </label>
                <select
                  value={updateData.courier}
                  onChange={(e) => setUpdateData({ ...updateData, courier: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Pilih kurir...</option>
                  {courierOptions.map((courier) => (
                    <option key={courier} value={courier}>
                      {courier}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Resi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={updateData.trackingNumber}
                  onChange={(e) => setUpdateData({ ...updateData, trackingNumber: e.target.value })}
                  placeholder="Masukkan nomor resi pengiriman"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </>
          )}

          <div className="flex space-x-3">
            <button
              onClick={handleUpdateShipment}
              disabled={loading}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center"
            >
              {loading ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div> : <Save className="h-4 w-4 mr-2" />}
              {loading ? "Menyimpan..." : "Simpan"}
            </button>

            <button onClick={handleCancel} disabled={loading} className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center">
              <X className="h-4 w-4 mr-2" />
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
