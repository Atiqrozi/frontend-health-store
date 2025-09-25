"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../hooks/useAuth";
import { notificationsAPI } from "../../lib/api";
import { Bell, ArrowLeft, Check, CheckCircle2, Info, AlertTriangle, XCircle, Filter, Search, Trash2, MoreVertical, Calendar } from "lucide-react";

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  isRead: boolean;
  createdAt: string;
  metadata?: {
    orderId?: string;
    productId?: string;
    vendorId?: string;
    link?: string;
  };
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all"); // all, unread, read
  const [filterCategory, setFilterCategory] = useState("all"); // all, info, success, warning, error
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [showActions, setShowActions] = useState(false);

  useEffect(() => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }
    fetchNotifications();
  }, [user]);

  useEffect(() => {
    filterNotifications();
  }, [notifications, searchTerm, filterType, filterCategory]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationsAPI.getAll();
      const notificationsList = response.data.notifications || [];
      setNotifications(notificationsList);
      setError("");
    } catch (err: any) {
      console.error("Failed to fetch notifications:", err);
      setError("Gagal memuat notifikasi");
    } finally {
      setLoading(false);
    }
  };

  const filterNotifications = () => {
    let filtered = notifications;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((notification) => notification.title.toLowerCase().includes(searchTerm.toLowerCase()) || notification.message.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    // Filter by read status
    if (filterType !== "all") {
      filtered = filtered.filter((notification) => (filterType === "unread" ? !notification.isRead : notification.isRead));
    }

    // Filter by category/type
    if (filterCategory !== "all") {
      filtered = filtered.filter((notification) => notification.type === filterCategory);
    }

    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setFilteredNotifications(filtered);
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationsAPI.markAsRead(notificationId);
      setNotifications((prev) => prev.map((notif) => (notif._id === notificationId ? { ...notif, isRead: true } : notif)));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter((n) => !n.isRead);
      await Promise.all(unreadNotifications.map((notif) => notificationsAPI.markAsRead(notif._id)));
      setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })));
      setSelectedNotifications([]);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const markSelectedAsRead = async () => {
    try {
      await Promise.all(selectedNotifications.map((id) => notificationsAPI.markAsRead(id)));
      setNotifications((prev) => prev.map((notif) => (selectedNotifications.includes(notif._id) ? { ...notif, isRead: true } : notif)));
      setSelectedNotifications([]);
    } catch (error) {
      console.error("Failed to mark selected notifications as read:", error);
    }
  };

  const handleSelectNotification = (notificationId: string) => {
    setSelectedNotifications((prev) => {
      if (prev.includes(notificationId)) {
        return prev.filter((id) => id !== notificationId);
      } else {
        return [...prev, notificationId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map((n) => n._id));
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-6 w-6 text-green-500" />;
      case "warning":
        return <AlertTriangle className="h-6 w-6 text-yellow-500" />;
      case "error":
        return <XCircle className="h-6 w-6 text-red-500" />;
      default:
        return <Info className="h-6 w-6 text-blue-500" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "success":
        return "Sukses";
      case "warning":
        return "Peringatan";
      case "error":
        return "Error";
      default:
        return "Info";
    }
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return "Baru saja";
    if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} jam yang lalu`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} hari yang lalu`;

    return date.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }

    // Handle navigation based on metadata
    if (notification.metadata?.link) {
      window.location.href = notification.metadata.link;
    } else if (notification.metadata?.orderId) {
      if (user?.role === "vendor") {
        window.location.href = "/vendor/orders";
      } else {
        window.location.href = "/user/dashboard";
      }
    } else if (notification.metadata?.productId) {
      window.location.href = `/user/products`;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat notifikasi...</p>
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
              <Link href={user?.role === "admin" ? "/admin/dashboard" : user?.role === "vendor" ? "/vendor/dashboard" : "/user/dashboard"} className="text-blue-600 hover:text-blue-700 flex items-center">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Kembali ke Dashboard
              </Link>
            </nav>

            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                  <Bell className="h-8 w-8 mr-3 text-blue-600" />
                  Notifikasi
                </h1>
                <p className="mt-1 text-sm text-gray-600">{unreadCount > 0 ? `${unreadCount} notifikasi belum dibaca` : "Semua notifikasi sudah dibaca"}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3">
                {selectedNotifications.length > 0 && (
                  <button onClick={markSelectedAsRead} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center">
                    <Check className="h-4 w-4 mr-2" />
                    Tandai Dibaca ({selectedNotifications.length})
                  </button>
                )}

                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    Tandai Semua Dibaca
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari notifikasi..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Read Status Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <select className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="all">Semua Status</option>
                <option value="unread">Belum Dibaca</option>
                <option value="read">Sudah Dibaca</option>
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                <option value="all">Semua Kategori</option>
                <option value="info">Info</option>
                <option value="success">Sukses</option>
                <option value="warning">Peringatan</option>
                <option value="error">Error</option>
              </select>
            </div>

            {/* Stats */}
            <div className="text-sm text-gray-600 flex items-center justify-between">
              <span>{filteredNotifications.length} notifikasi</span>
              {filteredNotifications.length > 0 && (
                <button onClick={handleSelectAll} className="text-blue-600 hover:text-blue-700">
                  {selectedNotifications.length === filteredNotifications.length ? "Batal Pilih" : "Pilih Semua"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">{searchTerm || filterType !== "all" || filterCategory !== "all" ? "Tidak ada notifikasi yang sesuai filter" : "Belum ada notifikasi"}</h3>
              <p className="text-gray-600">{searchTerm || filterType !== "all" || filterCategory !== "all" ? "Coba ubah filter atau kata kunci pencarian" : "Notifikasi akan muncul di sini ketika ada aktivitas terbaru"}</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-6 hover:bg-gray-50 cursor-pointer transition-colors duration-200 ${!notification.isRead ? "bg-blue-50 border-l-4 border-l-blue-500" : ""} ${
                    selectedNotifications.includes(notification._id) ? "bg-blue-100" : ""
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex items-start space-x-4">
                    {/* Checkbox */}
                    <div className="flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.includes(notification._id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleSelectNotification(notification._id);
                        }}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </div>

                    {/* Icon */}
                    <div className="flex-shrink-0">{getNotificationIcon(notification.type)}</div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`text-base font-medium text-gray-900 ${!notification.isRead ? "font-semibold" : ""}`}>{notification.title}</h3>
                        <div className="flex items-center space-x-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              notification.type === "success"
                                ? "bg-green-100 text-green-800"
                                : notification.type === "warning"
                                ? "bg-yellow-100 text-yellow-800"
                                : notification.type === "error"
                                ? "bg-red-100 text-red-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {getTypeLabel(notification.type)}
                          </span>
                          {!notification.isRead && <div className="h-2 w-2 bg-blue-600 rounded-full"></div>}
                        </div>
                      </div>

                      <p className="text-gray-600 mb-2">{notification.message}</p>

                      <div className="flex items-center text-sm text-gray-400">
                        <Calendar className="h-4 w-4 mr-1" />
                        {getTimeAgo(notification.createdAt)}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0">
                      {!notification.isRead && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notification._id);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                          title="Tandai sebagai dibaca"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
