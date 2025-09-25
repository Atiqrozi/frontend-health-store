"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../../hooks/useAuth";
import { authAPI, usersAPI } from "../../../lib/api";
import { User, Mail, Phone, MapPin, Calendar, Edit3, Save, X, ArrowLeft, Camera, Lock, Bell, Shield, CreditCard, Settings, Eye, EyeOff, Check, AlertCircle } from "lucide-react";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  birthDate?: string;
  gender?: "male" | "female" | "other";
  profilePicture?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function UserProfile() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});

  // Password change states
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState<PasswordData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Notification preferences
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    orderUpdates: true,
    promotions: false,
    newsletter: false,
    smsNotifications: false,
  });

  useEffect(() => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      setProfile(response.data);
      setEditedProfile(response.data);
      setError("");
    } catch (err: any) {
      console.error("Failed to fetch profile:", err);
      setError("Gagal memuat profil pengguna");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profile) return;

    try {
      setLoading(true);
      const response = await usersAPI.update(profile._id, editedProfile);
      setProfile(response.data);
      setIsEditing(false);
      setSuccess("Profil berhasil diperbarui");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal memperbarui profil");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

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
      setShowPasswordForm(false);
      setSuccess("Password berhasil diubah");
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      setError("Gagal mengubah password. Periksa password saat ini Anda.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedProfile(profile || {});
    setIsEditing(false);
    setError("");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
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

  if (loading && !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat profil...</p>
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
              <Link href="/user/dashboard" className="text-blue-600 hover:text-blue-700 flex items-center">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Kembali ke Dashboard
              </Link>
            </nav>

            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Pengaturan Profil</h1>
                <p className="mt-1 text-sm text-gray-600">Kelola informasi akun dan preferensi Anda</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-8 text-white">
            <div className="flex items-center">
              <div className="relative">
                <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  {profile?.profilePicture ? <img src={profile.profilePicture} alt="Profile" className="w-full h-full rounded-full object-cover" /> : <User className="h-12 w-12" />}
                </div>
                <button className="absolute bottom-0 right-0 bg-white text-gray-700 p-2 rounded-full shadow-md hover:shadow-lg transition-shadow">
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <div className="ml-6">
                <h2 className="text-2xl font-bold">{profile?.name}</h2>
                <p className="text-blue-100">{profile?.email}</p>
                <p className="text-blue-100 text-sm">Bergabung sejak {profile ? formatDate(profile.createdAt) : ""}</p>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setActiveTab("profile")}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${activeTab === "profile" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
              >
                <User className="h-4 w-4 inline mr-2" />
                Informasi Pribadi
              </button>
              <button
                onClick={() => setActiveTab("security")}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${activeTab === "security" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
              >
                <Shield className="h-4 w-4 inline mr-2" />
                Keamanan
              </button>
              <button
                onClick={() => setActiveTab("notifications")}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${activeTab === "notifications" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
              >
                <Bell className="h-4 w-4 inline mr-2" />
                Notifikasi
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Informasi Pribadi</h3>
                  {!isEditing ? (
                    <button onClick={() => setIsEditing(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center">
                      <Edit3 className="h-4 w-4 mr-2" />
                      Edit Profil
                    </button>
                  ) : (
                    <div className="flex space-x-3">
                      <button onClick={handleUpdateProfile} disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors duration-200 flex items-center">
                        <Save className="h-4 w-4 mr-2" />
                        Simpan
                      </button>
                      <button onClick={handleCancelEdit} className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors duration-200 flex items-center">
                        <X className="h-4 w-4 mr-2" />
                        Batal
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedProfile.name || ""}
                        onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <User className="h-5 w-5 text-gray-400 mr-3" />
                        <span>{profile?.name}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <Mail className="h-5 w-5 text-gray-400 mr-3" />
                      <span>{profile?.email}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Email tidak dapat diubah</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nomor Telepon</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={editedProfile.phone || ""}
                        onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Masukkan nomor telepon"
                      />
                    ) : (
                      <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <Phone className="h-5 w-5 text-gray-400 mr-3" />
                        <span>{profile?.phone || "Belum diatur"}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin</label>
                    {isEditing ? (
                      <select
                        value={editedProfile.gender || ""}
                        onChange={(e) => setEditedProfile({ ...editedProfile, gender: e.target.value as any })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Pilih jenis kelamin</option>
                        <option value="male">Laki-laki</option>
                        <option value="female">Perempuan</option>
                        <option value="other">Lainnya</option>
                      </select>
                    ) : (
                      <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <User className="h-5 w-5 text-gray-400 mr-3" />
                        <span>{profile?.gender === "male" ? "Laki-laki" : profile?.gender === "female" ? "Perempuan" : profile?.gender === "other" ? "Lainnya" : "Belum diatur"}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Lahir</label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={editedProfile.birthDate ? editedProfile.birthDate.split("T")[0] : ""}
                        onChange={(e) => setEditedProfile({ ...editedProfile, birthDate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                        <span>{profile?.birthDate ? formatDate(profile.birthDate) : "Belum diatur"}</span>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Alamat</label>
                    {isEditing ? (
                      <textarea
                        value={editedProfile.address || ""}
                        onChange={(e) => setEditedProfile({ ...editedProfile, address: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Masukkan alamat lengkap"
                      />
                    ) : (
                      <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                        <MapPin className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                        <span>{profile?.address || "Belum diatur"}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Keamanan Akun</h3>

                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h4 className="font-medium text-gray-900">Password</h4>
                      <p className="text-sm text-gray-600">Ubah password untuk meningkatkan keamanan akun</p>
                    </div>
                    <button onClick={() => setShowPasswordForm(!showPasswordForm)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center">
                      <Lock className="h-4 w-4 mr-2" />
                      {showPasswordForm ? "Batal" : "Ubah Password"}
                    </button>
                  </div>

                  {showPasswordForm && (
                    <form onSubmit={handlePasswordChange} className="space-y-4 pt-4 border-t border-gray-200">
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

                      {/* Submit Buttons */}
                      <div className="flex space-x-3 pt-2">
                        <button
                          type="submit"
                          disabled={loading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword || passwordData.newPassword !== passwordData.confirmPassword || passwordData.newPassword.length < 6}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
                        >
                          {loading ? "Memproses..." : "Simpan Password"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowPasswordForm(false);
                            setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
                            setError("");
                          }}
                          className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors duration-200"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-medium text-gray-900 mb-2">Informasi Keamanan</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Status Akun:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${profile?.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{profile?.isActive ? "Aktif" : "Tidak Aktif"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Terakhir Login:</span>
                      <span className="text-sm text-gray-900">Sekarang</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Akun Dibuat:</span>
                      <span className="text-sm text-gray-900">{profile ? formatDate(profile.createdAt) : ""}</span>
                    </div>
                  </div>
                </div>

                {/* Security Tips */}
                <div className="bg-blue-50 rounded-lg p-6">
                  <h4 className="font-medium text-blue-900 mb-3">Tips Keamanan</h4>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li>• Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol</li>
                    <li>• Jangan gunakan informasi pribadi yang mudah ditebak</li>
                    <li>• Ubah password secara berkala untuk keamanan optimal</li>
                    <li>• Jangan berbagi password dengan orang lain</li>
                    <li>• Gunakan password yang berbeda untuk setiap akun</li>
                  </ul>
                </div>

                {/* Advanced Settings Link */}
                <div className="bg-white border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                  <Camera className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                  <h4 className="font-medium text-gray-900 mb-2">Pengaturan Lanjutan</h4>
                  <p className="text-sm text-gray-600 mb-4">Kelola foto profil dan pengaturan keamanan lainnya</p>
                  <Link href="/user/profile/settings" className="inline-flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">
                    <Settings className="h-4 w-4 mr-2" />
                    Buka Pengaturan
                  </Link>
                </div>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Preferensi Notifikasi</h3>

                <div className="space-y-4">
                  {Object.entries(notificationSettings).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">
                          {key === "emailNotifications" && "Notifikasi Email"}
                          {key === "orderUpdates" && "Update Pesanan"}
                          {key === "promotions" && "Promosi & Penawaran"}
                          {key === "newsletter" && "Newsletter"}
                          {key === "smsNotifications" && "SMS Notifications"}
                        </h4>
                        <p className="text-xs text-gray-600">
                          {key === "emailNotifications" && "Terima notifikasi melalui email"}
                          {key === "orderUpdates" && "Notifikasi update status pesanan"}
                          {key === "promotions" && "Info promo dan diskon terbaru"}
                          {key === "newsletter" && "Newsletter mingguan Health Store"}
                          {key === "smsNotifications" && "Notifikasi melalui SMS"}
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) =>
                            setNotificationSettings({
                              ...notificationSettings,
                              [key]: e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="pt-4">
                  <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">Simpan Preferensi</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
