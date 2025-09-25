// Utility functions untuk API calls ke backend
import axios from "axios";
import Cookies from "js-cookie";

// Base URL API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Axios instance dengan interceptors
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Untuk mengirim cookie httpOnly
});

// Request interceptor untuk menambahkan token dari localStorage jika ada
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor untuk handle error dan refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired atau invalid, redirect ke login
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth API functions
export const authAPI = {
  register: (userData: any) => api.post("/auth/register", userData),
  registerVendor: (vendorData: FormData) => api.post("/auth/register-vendor", vendorData),
  login: (credentials: any) => api.post("/auth/login", credentials),
  logout: () => api.post("/auth/logout"),
  getProfile: () => api.get("/auth/me"),
};

// Products API functions
export const productsAPI = {
  getAll: (params?: any) => api.get("/products", { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (productData: FormData) => api.post("/products", productData),
  update: (id: string, productData: FormData) => api.put(`/products/${id}`, productData),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// Orders API functions
export const ordersAPI = {
  create: (orderData: any) => api.post("/orders", orderData),
  getAll: () => api.get("/orders"),
  getMyOrders: () => api.get("/orders/my"),
  getById: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, statusData: any) => api.put(`/orders/${id}/status`, statusData),
  getByVendor: (vendorId: string) => api.get(`/orders/vendor/${vendorId}`),
  getByUser: (userId: string) => api.get(`/orders/user/${userId}`),
};

// Vendors API functions
export const vendorsAPI = {
  apply: (vendorData: FormData) => api.post("/vendors/apply", vendorData),
  getAll: () => api.get("/vendors"),
  getMyProfile: () => api.get("/vendors/profile/me"), // New endpoint for current vendor profile
  approve: (id: string) => api.put(`/vendors/${id}/approve`),
  reject: (id: string) => api.put(`/vendors/${id}/reject`),
  getById: (id: string) => api.get(`/vendors/${id}`),
  update: (id: string, vendorData: any) => api.put(`/vendors/${id}`, vendorData),
  delete: (id: string) => api.delete(`/vendors/${id}`),
};

// Payments API functions
export const paymentsAPI = {
  mockPayment: (paymentData: any) => api.post("/payments/mock", paymentData),
  updateStatus: (id: string, statusData: any) => api.put(`/payments/${id}/status`, statusData),
};

// Notifications API functions
export const notificationsAPI = {
  getAll: () => api.get("/notifications"),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
};

// Shipment API functions
export const shipmentAPI = {
  updateStatus: (id: string, statusData: any) => api.put(`/shipment/${id}`, statusData),
};

// Admin API functions
export const adminAPI = {
  getOverview: () => api.get("/admin/overview"),
  getEnhancedAnalytics: () => api.get("/admin/analytics"),
  getRevenueReports: (params?: any) => api.get("/admin/revenue-reports", { params }),
  getSalesReport: () => api.get("/admin/reports"),
  getUsers: () => api.get("/admin/users"),
  getVendors: () => api.get("/admin/vendors"),
  getDashboardStats: () => api.get("/admin/dashboard-stats"),
  getSystemHealth: () => api.get("/admin/system-health"),
};

// Vendor Analytics API functions
export const vendorAnalyticsAPI = {
  getAnalytics: () => api.get("/vendor-analytics"),
  getSalesReport: (params?: any) => api.get("/vendor-analytics/sales-report", { params }),
};

// Users API functions (Admin only)
export const usersAPI = {
  getAll: () => api.get("/users"),
  getById: (id: string) => api.get(`/users/${id}`),
  update: (id: string, userData: any) => api.put(`/users/${id}`, userData),
  delete: (id: string) => api.delete(`/users/${id}`),
  getStats: () => api.get("/users/stats"),
};

// Wishlist API functions
export const wishlistAPI = {
  getAll: () => api.get("/wishlist"),
  add: (productId: string) => api.post("/wishlist", { productId }),
  remove: (productId: string) => api.delete(`/wishlist/${productId}`),
  checkStatus: (productId: string) => api.get(`/wishlist/check/${productId}`),
  clear: () => api.delete("/wishlist"),
};

// Search API functions
export const searchAPI = {
  advancedSearch: (params: any) => api.get("/search/advanced", { params }),
  getSuggestions: (params: any) => api.get("/search/suggestions", { params }),
  getFilterOptions: () => api.get("/search/filters"),
  getPopularSearches: () => api.get("/search/popular"),
};

export default api;
