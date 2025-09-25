"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../../../hooks/useAuth";
import { User, Key, Eye, EyeOff, Check, AlertCircle, X, ArrowLeft } from "lucide-react";

interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function AccountSettings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Password change states
  const [passwordData, setPasswordData] = useState<PasswordChangeData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    if (!user || user.role !== "user") {
      window.location.href = "/auth/login";
    }
  }, [user]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Konfirmasi password tidak cocok");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError("Password baru minimal 6 karakter");
      return;
    }

    if (passwordData.newPassword === passwordData.currentPassword) {
      setError("Password baru harus berbeda dengan password saat ini");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Simulate password change API call
      // Replace this with actual API call when backend supports password change
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setSuccess("Password berhasil diubah");
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      setError("Gagal mengubah password. Periksa password saat ini Anda.");
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const togglePasswordVisibility = (field: keyof typeof showPasswords) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  if (!user || user.role !== "user") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <User className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
          <p className="text-gray-600">Anda tidak memiliki akses ke halaman ini.</p>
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
              <Link href="/user/profile" className="text-blue-600 hover:text-blue-700 flex items-center">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Kembali ke Profil
              </Link>
            </nav>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">Pengaturan Akun</h1>
              <p className="mt-1 text-sm text-gray-600">Kelola password dan keamanan akun Anda</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex justify-between items-center">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              {error}
            </div>
            <button onClick={clearMessages} className="text-red-700 hover:text-red-900">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex justify-between items-center">
            <div className="flex items-center">
              <Check className="h-5 w-5 mr-2" />
              {success}
            </div>
            <button onClick={clearMessages} className="text-green-700 hover:text-green-900">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="space-y-8">
          {/* Password Change Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-6">
              <Key className="h-6 w-6 text-blue-600 mr-3" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Ubah Password</h2>
                <p className="text-sm text-gray-600">Update password untuk keamanan akun</p>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-6">
              {/* Current Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password Saat Ini *</label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? "text" : "password"}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <button type="button" onClick={() => togglePasswordVisibility("current")} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
                    {showPasswords.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password Baru *</label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    minLength={6}
                    required
                  />
                  <button type="button" onClick={() => togglePasswordVisibility("new")} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
                    {showPasswords.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Minimal 6 karakter</p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Konfirmasi Password Baru *</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <button type="button" onClick={() => togglePasswordVisibility("confirm")} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
                    {showPasswords.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && <p className="text-xs text-red-500 mt-1">Password tidak cocok</p>}
              </div>

              {/* Password Strength Indicator */}
              {passwordData.newPassword && (
                <div className="space-y-2">
                  <p className="text-sm text-gray-700">Kekuatan Password:</p>
                  <div className="space-y-1 text-xs">
                    <div className={`flex items-center ${passwordData.newPassword.length >= 6 ? "text-green-600" : "text-gray-400"}`}>
                      <Check className={`h-3 w-3 mr-2 ${passwordData.newPassword.length >= 6 ? "text-green-600" : "text-gray-400"}`} />
                      Minimal 6 karakter
                    </div>
                    <div className={`flex items-center ${/[A-Z]/.test(passwordData.newPassword) ? "text-green-600" : "text-gray-400"}`}>
                      <Check className={`h-3 w-3 mr-2 ${/[A-Z]/.test(passwordData.newPassword) ? "text-green-600" : "text-gray-400"}`} />
                      Mengandung huruf besar
                    </div>
                    <div className={`flex items-center ${/[0-9]/.test(passwordData.newPassword) ? "text-green-600" : "text-gray-400"}`}>
                      <Check className={`h-3 w-3 mr-2 ${/[0-9]/.test(passwordData.newPassword) ? "text-green-600" : "text-gray-400"}`} />
                      Mengandung angka
                    </div>
                    <div className={`flex items-center ${/[!@#$%^&*(),.?":{}|<>]/.test(passwordData.newPassword) ? "text-green-600" : "text-gray-400"}`}>
                      <Check className={`h-3 w-3 mr-2 ${/[!@#$%^&*(),.?":{}|<>]/.test(passwordData.newPassword) ? "text-green-600" : "text-gray-400"}`} />
                      Mengandung simbol
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword || passwordData.newPassword !== passwordData.confirmPassword || passwordData.newPassword.length < 6}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
                >
                  {loading ? "Memproses..." : "Ubah Password"}
                </button>
              </div>
            </form>
          </div>

          {/* Security Tips */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-blue-900 mb-3">Tips Keamanan</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol</li>
              <li>• Jangan gunakan informasi pribadi yang mudah ditebak</li>
              <li>• Ubah password secara berkala untuk keamanan optimal</li>
              <li>• Jangan berbagi password dengan orang lain</li>
              <li>• Gunakan password yang berbeda untuk setiap akun</li>
            </ul>
          </div>

          {/* Account Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Tindakan Akun</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">Logout dari Semua Device</h4>
                  <p className="text-sm text-gray-600">Keluar dari semua perangkat yang terhubung dengan akun Anda</p>
                </div>
                <button className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors duration-200 text-sm">Logout Semua</button>
              </div>

              <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
                <div>
                  <h4 className="font-medium text-red-900">Nonaktifkan Akun</h4>
                  <p className="text-sm text-red-600">Sementara nonaktifkan akun Anda. Anda dapat mengaktifkannya kembali kapan saja</p>
                </div>
                <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm">Nonaktifkan</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
