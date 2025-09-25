export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "vendor" | "user";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  vendor?: Vendor;
}

export interface Vendor {
  id: string;
  userId: string;
  storeName: string;
  businessAddress: string;
  description: string;
  documents: string[];
  isApproved: boolean;
  appliedAt: string;
  approvedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  subCategory: string;
  brand: string;
  stock: number;
  images: string[];
  specifications: Record<string, any>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  vendor?: Vendor;
}

export interface Order {
  id: string;
  userId: string;
  vendorId: string;
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
  shippingAddress: ShippingAddress;
  paymentId?: string;
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
  vendor?: Vendor;
  payment?: Payment;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  total: number;
  product?: Product;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
}

export interface Payment {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  method: "bank_transfer" | "e_wallet" | "cod";
  status: "pending" | "paid" | "failed" | "refunded";
  paymentProof?: string;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
  order?: Order;
  user?: User;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
  user?: User;
}

export interface CartItem {
  productId: string;
  quantity: number;
  product?: Product;
}

export interface AuthResponse {
  message: string;
  user: User;
  token?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}
