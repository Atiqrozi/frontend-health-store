"use client";
import { useState, useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { productsAPI, ordersAPI } from "../../../lib/api";
import { ShoppingCart, Plus, Minus, Trash2, Package, CreditCard, MapPin, User, Phone, ArrowLeft, CheckCircle } from "lucide-react";

interface CartItem {
  productId: string;
  quantity: number;
  product?: {
    _id: string;
    name: string;
    price: number;
    stock: number;
    imageUrl?: string;
    vendor: {
      _id: string;
      storeName: string;
    };
  };
}

interface ShippingInfo {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  notes?: string;
}

export default function ShoppingCartPage() {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    fullName: user?.name || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    notes: "",
  });
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    if (user) {
      loadCartWithProducts();
    } else {
      // Redirect to login if not authenticated
      window.location.href = "/auth/login";
    }
  }, [user]);

  const loadCartWithProducts = async () => {
    try {
      setLoading(true);
      const savedCart = localStorage.getItem("cart");
      if (!savedCart) {
        setLoading(false);
        return;
      }

      const cartItems: CartItem[] = JSON.parse(savedCart);
      if (cartItems.length === 0) {
        setLoading(false);
        return;
      }

      // Fetch product details for each cart item
      const cartWithProducts = await Promise.all(
        cartItems.map(async (item) => {
          try {
            const response = await productsAPI.getById(item.productId);
            return {
              ...item,
              product: response.data.product,
            };
          } catch (err) {
            console.error(`Error fetching product ${item.productId}:`, err);
            return null;
          }
        })
      );

      // Filter out null values (products that couldn't be fetched)
      const validCartItems = cartWithProducts.filter((item) => item !== null) as CartItem[];
      setCart(validCartItems);

      // Update localStorage with valid items only
      const validItemsForStorage = validCartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));
      localStorage.setItem("cart", JSON.stringify(validItemsForStorage));
    } catch (err: any) {
      setError("Gagal memuat keranjang belanja");
      console.error("Load cart error:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateCart = (newCart: CartItem[]) => {
    setCart(newCart);
    const cartForStorage = newCart.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
    localStorage.setItem("cart", JSON.stringify(cartForStorage));
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const newCart = cart.map((item) => (item.productId === productId ? { ...item, quantity: newQuantity } : item));
    updateCart(newCart);
  };

  const removeFromCart = (productId: string) => {
    const newCart = cart.filter((item) => item.productId !== productId);
    updateCart(newCart);
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      return total + (item.product?.price || 0) * item.quantity;
    }, 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      setError("Keranjang belanja kosong");
      return;
    }

    // Validate stock
    const outOfStockItems = cart.filter((item) => item.product && item.quantity > item.product.stock);

    if (outOfStockItems.length > 0) {
      setError("Beberapa produk melebihi stok yang tersedia");
      return;
    }

    setStep("checkout");
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      // Prepare order data
      const orderData = {
        items: cart.map((item) => ({
          product: item.productId,
          quantity: item.quantity,
          price: item.product?.price || 0,
        })),
        totalAmount: getTotalPrice(),
        shippingAddress: shippingInfo,
        notes: shippingInfo.notes,
      };

      const response = await ordersAPI.create(orderData);
      const createdOrder = response.data.order;

      setOrderNumber(createdOrder.orderNumber);
      clearCart();
      setStep("success");
    } catch (err: any) {
      setError("Gagal membuat pesanan. Silakan coba lagi.");
      console.error("Create order error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && step === "cart") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat keranjang...</p>
        </div>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Pesanan Berhasil!</h1>
          <p className="text-gray-600 mb-4">Pesanan Anda telah berhasil dibuat dengan nomor:</p>
          <p className="text-xl font-bold text-blue-600 mb-6">#{orderNumber}</p>
          <p className="text-sm text-gray-600 mb-6">Kami akan segera memproses pesanan Anda. Silakan lakukan pembayaran sesuai instruksi yang akan dikirim ke email Anda.</p>
          <div className="space-y-3">
            <button onClick={() => (window.location.href = "/user/orders")} className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200">
              Lihat Status Pesanan
            </button>
            <button onClick={() => (window.location.href = "/user/products")} className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors duration-200">
              Lanjut Berbelanja
            </button>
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
          <div className="flex items-center py-6">
            {step === "checkout" && (
              <button onClick={() => setStep("cart")} className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <ArrowLeft className="h-6 w-6" />
              </button>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{step === "cart" ? "Keranjang Belanja" : "Checkout"}</h1>
              <p className="mt-1 text-sm text-gray-600">{step === "cart" ? `${getTotalItems()} item dalam keranjang` : "Lengkapi informasi pengiriman"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

        {step === "cart" ? (
          /* Cart View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Item dalam Keranjang</h2>
                </div>

                <div className="p-6">
                  {cart.length === 0 ? (
                    <div className="text-center py-12">
                      <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Keranjang kosong</h3>
                      <p className="text-gray-600 mb-4">Belum ada produk dalam keranjang Anda</p>
                      <button onClick={() => (window.location.href = "/user/products")} className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200">
                        Mulai Berbelanja
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div key={item.productId} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center">
                            {item.product?.imageUrl ? (
                              <img src={item.product.imageUrl} alt={item.product.name} className="w-16 h-16 object-cover rounded-lg mr-4" />
                            ) : (
                              <div className="w-16 h-16 bg-gray-200 rounded-lg mr-4 flex items-center justify-center">
                                <Package className="h-8 w-8 text-gray-400" />
                              </div>
                            )}

                            <div>
                              <h3 className="font-medium text-gray-900">{item.product?.name}</h3>
                              <p className="text-sm text-gray-600">{item.product?.vendor.storeName}</p>
                              <p className="text-lg font-bold text-blue-600">Rp {((item.product?.price || 0) * item.quantity).toLocaleString("id-ID")}</p>
                              <p className="text-sm text-gray-500">@Rp {(item.product?.price || 0).toLocaleString("id-ID")}</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4">
                            {/* Quantity Controls */}
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-lg">
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="px-4 py-2 text-sm font-medium">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                disabled={item.quantity >= (item.product?.stock || 0)}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-lg disabled:bg-gray-100 disabled:cursor-not-allowed"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>

                            {/* Remove Button */}
                            <button onClick={() => removeFromCart(item.productId)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200">
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            {cart.length > 0 && (
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow p-6 sticky top-8">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Ringkasan Pesanan</h2>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal ({getTotalItems()} item)</span>
                      <span className="font-medium">Rp {getTotalPrice().toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ongkos Kirim</span>
                      <span className="font-medium text-green-600">GRATIS</span>
                    </div>
                    <hr />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-blue-600">Rp {getTotalPrice().toLocaleString("id-ID")}</span>
                    </div>
                  </div>

                  <button onClick={handleCheckout} className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Lanjut ke Checkout
                  </button>

                  <button onClick={clearCart} className="w-full mt-3 border border-gray-300 text-gray-700 py-2 px-6 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    Kosongkan Keranjang
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Checkout View */
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Shipping Information */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center mb-6">
                  <MapPin className="h-6 w-6 text-blue-600 mr-2" />
                  <h2 className="text-lg font-medium text-gray-900">Informasi Pengiriman</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        required
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={shippingInfo.fullName}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, fullName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        type="tel"
                        required
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={shippingInfo.phone}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap *</label>
                    <textarea
                      required
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={shippingInfo.address}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kota *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={shippingInfo.city}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kode Pos *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={shippingInfo.postalCode}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, postalCode: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Catatan (Opsional)</label>
                    <textarea
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Catatan tambahan untuk pengiriman..."
                      value={shippingInfo.notes}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, notes: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary & Place Order */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6 sticky top-8">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Ringkasan Pesanan</h2>

                {/* Order Items Summary */}
                <div className="space-y-2 mb-4">
                  {cart.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {item.product?.name} x{item.quantity}
                      </span>
                      <span className="font-medium">Rp {((item.product?.price || 0) * item.quantity).toLocaleString("id-ID")}</span>
                    </div>
                  ))}
                </div>

                <hr className="mb-4" />

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">Rp {getTotalPrice().toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ongkos Kirim</span>
                    <span className="font-medium text-green-600">GRATIS</span>
                  </div>
                  <hr />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-blue-600">Rp {getTotalPrice().toLocaleString("id-ID")}</span>
                  </div>
                </div>

                <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors duration-200 flex items-center justify-center">
                  {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div> : <CheckCircle className="h-5 w-5 mr-2" />}
                  {loading ? "Memproses..." : "Buat Pesanan"}
                </button>

                <p className="text-xs text-gray-600 mt-3 text-center">Dengan menekan "Buat Pesanan", Anda menyetujui syarat dan ketentuan kami</p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
