"use client";
import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import { ArrowRight, Shield, Truck, Clock, Star } from "lucide-react";

export default function Home() {
  // Data produk populer (contoh)
  const popularProducts = [
    {
      id: 1,
      name: "Paracetamol 500mg",
      category: "Obat Bebas",
      price: 10000,
      image: "https://picsum.photos/300/200?random=1",
      rating: 4.5,
      vendor: "Apotek Sehat",
    },
    {
      id: 2,
      name: "Vitamin C 1000mg",
      category: "Suplemen",
      price: 25000,
      image: "https://picsum.photos/300/200?random=2",
      rating: 4.8,
      vendor: "Health Plus",
    },
    {
      id: 3,
      name: "Masker Medis 3 Ply",
      category: "Alat Kesehatan",
      price: 15000,
      image: "https://picsum.photos/300/200?random=3",
      rating: 4.3,
      vendor: "MediCare Store",
    },
    {
      id: 4,
      name: "Termometer Digital",
      category: "Alat Kesehatan",
      price: 45000,
      image: "https://picsum.photos/300/200?random=4",
      rating: 4.6,
      vendor: "Health Tech",
    },
  ];

  const categories = [
    { name: "Obat Bebas", icon: "💊", count: "120+" },
    { name: "Suplemen", icon: "🍃", count: "85+" },
    { name: "Alat Kesehatan", icon: "🩺", count: "60+" },
    { name: "Perawatan Tubuh", icon: "🧴", count: "95+" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Toko Kesehatan <br />
              <span className="text-primary-200">Terpercaya</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">Dapatkan obat dan produk kesehatan berkualitas dengan harga terjangkau</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/products" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center justify-center">
                Belanja Sekarang
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link href="/auth/register-vendor" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors inline-flex items-center justify-center">
                Daftar Sebagai Vendor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Kenapa Pilih Health Store?</h2>
            <p className="text-lg text-gray-600">Komitmen kami untuk kesehatan Anda</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Produk Terjamin</h3>
              <p className="text-gray-600">Semua produk telah melewati verifikasi ketat dan memiliki izin resmi BPOM</p>
            </div>

            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Pengiriman Cepat</h3>
              <p className="text-gray-600">Pengiriman ke seluruh Indonesia dengan tracking real-time</p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Layanan 24/7</h3>
              <p className="text-gray-600">Customer service siap membantu Anda kapan saja</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Kategori Produk</h2>
            <p className="text-lg text-gray-600">Temukan produk kesehatan sesuai kebutuhan Anda</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link key={index} href={`/products?category=${encodeURIComponent(category.name)}`} className="card p-6 text-center hover:scale-105 transition-transform cursor-pointer">
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
                <p className="text-sm text-gray-500">{category.count} produk</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Produk Populer</h2>
              <p className="text-lg text-gray-600">Produk terlaris pilihan pelanggan</p>
            </div>
            <Link href="/products" className="btn-primary">
              Lihat Semua
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`} className="card group">
                <div className="aspect-w-4 aspect-h-3 bg-gray-200 overflow-hidden">
                  <Image src={product.image} alt={product.name} width={300} height={200} className="object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-500 mb-1">{product.category}</p>
                  <h3 className="font-semibold text-gray-900 mb-2">{product.name}</h3>
                  <div className="flex items-center mb-2">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-500 ml-1">{product.rating}</span>
                    <span className="text-sm text-gray-400 ml-2">• {product.vendor}</span>
                  </div>
                  <p className="text-lg font-bold text-primary-600">Rp {product.price.toLocaleString("id-ID")}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ingin Menjual Produk Kesehatan?</h2>
          <p className="text-xl mb-8 text-primary-100">Bergabunglah dengan ribuan vendor terpercaya di Health Store</p>
          <Link href="/auth/register-vendor" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center">
            Daftar Sebagai Vendor
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-primary-600 text-white p-2 rounded-lg">
                  <div className="w-6 h-6 flex items-center justify-center font-bold">H</div>
                </div>
                <span className="text-xl font-bold">Health Store</span>
              </div>
              <p className="text-gray-400 mb-4">Platform e-commerce kesehatan terpercaya untuk kebutuhan obat dan produk kesehatan Anda.</p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Tautan</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/products" className="hover:text-white">
                    Produk
                  </Link>
                </li>
                <li>
                  <Link href="/auth/register" className="hover:text-white">
                    Daftar
                  </Link>
                </li>
                <li>
                  <Link href="/auth/login" className="hover:text-white">
                    Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Bantuan</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#" className="hover:text-white">
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Kontak
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Kebijakan Privasi
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Health Store. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
