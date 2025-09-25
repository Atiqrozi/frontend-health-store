"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../../hooks/useAuth";
import { Clock, CheckCircle, XCircle, FileText, Mail } from "lucide-react";

export default function VendorPendingPage() {
  const { user, logout } = useAuth();

  useEffect(() => {
    // Redirect if not vendor or already approved
    if (!user || user.role !== "vendor") {
      window.location.href = "/auth/login";
    } else if (user.vendor?.isApproved) {
      window.location.href = "/vendor/dashboard";
    }
  }, [user]);

  if (!user || user.role !== "vendor") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="flex justify-center items-center space-x-2 mb-6">
            <div className="bg-primary-600 text-white p-2 rounded-lg">
              <div className="w-6 h-6 flex items-center justify-center font-bold">H</div>
            </div>
            <span className="text-2xl font-bold text-gray-900">Health Store</span>
          </Link>

          <div className="flex justify-center mb-6">
            <Clock className="h-16 w-16 text-yellow-500" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pendaftaran Vendor Sedang Diproses</h1>
          <p className="text-lg text-gray-600">Akun vendor Anda sedang menunggu persetujuan dari admin</p>
        </div>

        {/* Status Card */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="border-l-4 border-yellow-400 bg-yellow-50 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <Clock className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <strong>Status:</strong> Menunggu Persetujuan Admin
                </p>
              </div>
            </div>
          </div>

          <h2 className="text-lg font-medium text-gray-900 mb-4">Informasi Akun Vendor Anda</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
              <p className="mt-1 text-sm text-gray-900">{user.name}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{user.email}</p>
            </div>

            {user.vendor && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Nama Toko</label>
                  <p className="mt-1 text-sm text-gray-900">{user.vendor.storeName}</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Alamat Bisnis</label>
                  <p className="mt-1 text-sm text-gray-900">{user.vendor.businessAddress}</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
                  <p className="mt-1 text-sm text-gray-900">{user.vendor.description}</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Tanggal Pendaftaran</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(user.vendor.appliedAt).toLocaleDateString("id-ID", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Process Timeline */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Proses Persetujuan</h3>

          <div className="flow-root">
            <ul className="space-y-6">
              <li className="relative">
                <div className="flex items-center">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Pendaftaran Lengkap</p>
                    <p className="text-sm text-gray-500">Anda telah mengisi semua data yang diperlukan</p>
                  </div>
                </div>
              </li>

              <li className="relative">
                <div className="flex items-center">
                  <Clock className="h-6 w-6 text-yellow-500" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Review Dokumen</p>
                    <p className="text-sm text-gray-500">Admin sedang memeriksa dokumen dan informasi Anda</p>
                  </div>
                </div>
              </li>

              <li className="relative">
                <div className="flex items-center">
                  <div className="h-6 w-6 rounded-full border-2 border-gray-300 bg-white"></div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Keputusan Admin</p>
                    <p className="text-sm text-gray-400">Menunggu persetujuan atau penolakan dari admin</p>
                  </div>
                </div>
              </li>

              <li className="relative">
                <div className="flex items-center">
                  <div className="h-6 w-6 rounded-full border-2 border-gray-300 bg-white"></div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Aktivasi Akun</p>
                    <p className="text-sm text-gray-400">Akun akan diaktifkan setelah disetujui</p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Information Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <FileText className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-900">Informasi Penting</h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Proses review biasanya memakan waktu 1-3 hari kerja</li>
                  <li>Pastikan dokumen yang diunggah jelas dan valid</li>
                  <li>Anda akan menerima email notifikasi ketika ada update status</li>
                  <li>Jika ditolak, Anda dapat mendaftar ulang dengan memperbaiki kekurangan</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-900">Butuh Bantuan?</h3>
              <p className="mt-2 text-sm text-gray-600">
                Jika Anda memiliki pertanyaan, silakan hubungi tim support kami di{" "}
                <a href="mailto:support@healthstore.com" className="text-primary-600 hover:text-primary-500">
                  support@healthstore.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/"
            className="flex-1 bg-white border border-gray-300 rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Kembali ke Beranda
          </Link>

          <button
            onClick={logout}
            className="flex-1 bg-primary-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
