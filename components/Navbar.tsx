"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Search, ShoppingCart, User, Menu, X } from "lucide-react";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return "/auth/login";
    switch (user.role) {
      case "admin":
        return "/admin/dashboard";
      case "vendor":
        return "/vendor/dashboard";
      default:
        return "/user/dashboard";
    }
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="bg-primary-600 text-white p-2 rounded-lg">
              <div className="w-6 h-6 flex items-center justify-center font-bold">H</div>
            </div>
            <span className="text-xl font-bold text-gray-900">Health Store</span>
          </Link>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input type="text" placeholder="Cari produk kesehatan..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/user/products" className="text-gray-700 hover:text-primary-600 font-medium">
              Produk
            </Link>

            {user ? (
              <>
                <Link href="/user/cart" className="relative p-2 text-gray-700 hover:text-primary-600">
                  <ShoppingCart className="h-6 w-6" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">0</span>
                </Link>

                {/* Notification Bell */}
                <NotificationBell />

                <div className="relative">
                  <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center space-x-2 text-gray-700 hover:text-primary-600">
                    <User className="h-6 w-6" />
                    <span className="font-medium">{user.name}</span>
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border">
                      <div className="py-1">
                        <Link href={getDashboardLink()} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsUserMenuOpen(false)}>
                          Dashboard
                        </Link>
                        {user.role === "user" && (
                          <Link href="/user/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsUserMenuOpen(false)}>
                            Profil Saya
                          </Link>
                        )}
                        <Link href="/notifications" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsUserMenuOpen(false)}>
                          Notifikasi
                        </Link>
                        <Link href="/shipment" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsUserMenuOpen(false)}>
                          Lacak Pesanan
                        </Link>
                        {(user.role === "admin" || user.role === "vendor") && (
                          <Link href="/analytics" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsUserMenuOpen(false)}>
                            Analytics
                          </Link>
                        )}
                        <Link href="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsUserMenuOpen(false)}>
                          Pesanan Saya
                        </Link>
                        <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link href="/auth/login" className="text-gray-700 hover:text-primary-600 font-medium">
                  Login
                </Link>
                <Link href="/auth/register" className="btn-primary">
                  Daftar
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-gray-700 hover:text-primary-600">
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {/* Mobile Search */}
              <div className="relative mb-3">
                <input type="text" placeholder="Cari produk kesehatan..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>

              <Link href="/products" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                Produk
              </Link>

              {user ? (
                <>
                  <Link href="/user/cart" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                    Keranjang
                  </Link>
                  <Link href="/notifications" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                    Notifikasi
                  </Link>
                  <Link href={getDashboardLink()} className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                    Dashboard
                  </Link>
                  {user.role === "user" && (
                    <Link href="/user/profile" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                      Profil Saya
                    </Link>
                  )}
                  {(user.role === "admin" || user.role === "vendor") && (
                    <Link href="/analytics" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                      Analytics
                    </Link>
                  )}
                  <Link href="/orders" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                    Pesanan Saya
                  </Link>
                  <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                    Login
                  </Link>
                  <Link href="/auth/register" className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium">
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
