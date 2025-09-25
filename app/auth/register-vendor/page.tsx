"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authAPI } from "../../../lib/api";
import { Eye, EyeOff, User, Mail, Lock, Store, MapPin, FileText, Upload, AlertCircle, Loader2, Phone, CheckCircle } from "lucide-react";

export default function RegisterVendorPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    storeName: "",
    businessAddress: "",
    description: "",
    documents: [] as File[],
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    // User data validation
    if (!formData.name.trim()) {
      errors.name = "Nama lengkap wajib diisi";
    } else if (formData.name.trim().length < 3) {
      errors.name = "Nama minimal 3 karakter";
    }

    if (!formData.email) {
      errors.email = "Email wajib diisi";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Format email tidak valid";
    }

    if (!formData.password) {
      errors.password = "Password wajib diisi";
    } else if (formData.password.length < 6) {
      errors.password = "Password minimal 6 karakter";
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = "Konfirmasi password wajib diisi";
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Konfirmasi password tidak sama";
    }

    if (!formData.phone) {
      errors.phone = "Nomor telepon wajib diisi";
    }

    // Vendor data validation
    if (!formData.storeName.trim()) {
      errors.storeName = "Nama toko wajib diisi";
    }

    if (!formData.businessAddress.trim()) {
      errors.businessAddress = "Alamat bisnis wajib diisi";
    }

    if (!formData.description.trim()) {
      errors.description = "Deskripsi toko wajib diisi";
    }

    if (formData.documents.length === 0) {
      errors.documents = "Minimal satu dokumen legal harus diupload";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData((prev) => ({
      ...prev,
      documents: [...prev.documents, ...files],
    }));

    // Clear validation error for documents
    if (validationErrors.documents) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.documents;
        return newErrors;
      });
    }
  };

  const removeDocument = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const vendorFormData = new FormData();

      // Append user data
      vendorFormData.append("name", formData.name.trim());
      vendorFormData.append("email", formData.email);
      vendorFormData.append("password", formData.password);
      vendorFormData.append("phone", formData.phone);

      // Append vendor data
      vendorFormData.append("storeName", formData.storeName.trim());
      vendorFormData.append("businessAddress", formData.businessAddress.trim());
      vendorFormData.append("description", formData.description.trim());

      // Append documents
      formData.documents.forEach((file) => {
        vendorFormData.append("documents", file);
      });

      const response = await authAPI.registerVendor(vendorFormData);

      // Registration successful
      alert("Registrasi vendor berhasil! Menunggu persetujuan admin. Silakan login.");
      router.push("/auth/login");
    } catch (err: any) {
      setError(err.response?.data?.message || "Terjadi kesalahan saat registrasi vendor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        {/* Logo */}
        <Link href="/" className="flex justify-center items-center space-x-3 mb-8 hover:scale-105 transition-transform duration-200">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3 rounded-xl shadow-lg">
            <div className="w-8 h-8 flex items-center justify-center font-bold text-lg">H</div>
          </div>
          <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Health Store</span>
        </Link>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Daftar Sebagai Vendor</h2>
          <p className="text-gray-600 mb-6">
            Sudah punya akun?{" "}
            <Link href="/auth/login" className="font-semibold text-blue-600 hover:text-blue-500 transition-colors duration-200">
              Login di sini
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-gray-200 backdrop-blur-sm">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Terjadi Kesalahan</p>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Header Section */}
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Store className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Registrasi Vendor</h3>
              <p className="text-gray-600 mt-2">Lengkapi data akun dan toko Anda</p>
            </div>

            {/* Personal Info Section */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Informasi Pribadi
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Nama Lengkap */}
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                    Nama Lengkap *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white hover:border-gray-400 ${
                        validationErrors.name ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      }`}
                      placeholder="Masukkan nama lengkap"
                    />
                  </div>
                  {validationErrors.name && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.name}</p>
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white hover:border-gray-400 ${
                        validationErrors.email ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      }`}
                      placeholder="contoh@email.com"
                    />
                  </div>
                  {validationErrors.email && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.email}</p>
                    </div>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                    Nomor Telepon *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white hover:border-gray-400 ${
                        validationErrors.phone ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      }`}
                      placeholder="08123456789"
                    />
                  </div>
                  {validationErrors.phone && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.phone}</p>
                    </div>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-12 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white hover:border-gray-400 ${
                        validationErrors.password ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      }`}
                      placeholder="Masukkan password"
                    />
                    <button type="button" className="absolute inset-y-0 right-0 pr-4 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors duration-200" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-700" /> : <Eye className="h-5 w-5 text-gray-500 hover:text-gray-700" />}
                    </button>
                  </div>
                  {validationErrors.password && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.password}</p>
                    </div>
                  )}
                </div>

                {/* Konfirmasi Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                    Konfirmasi Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-12 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white hover:border-gray-400 ${
                        validationErrors.confirmPassword ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      }`}
                      placeholder="Ulangi password"
                    />
                    <button type="button" className="absolute inset-y-0 right-0 pr-4 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors duration-200" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                      {showConfirmPassword ? <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-700" /> : <Eye className="h-5 w-5 text-gray-500 hover:text-gray-700" />}
                    </button>
                  </div>
                  {validationErrors.confirmPassword && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.confirmPassword}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Vendor Info Section */}
            <div className="bg-green-50 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Store className="h-5 w-5 mr-2" />
                Informasi Toko
              </h4>

              <div className="space-y-6">
                {/* Nama Toko */}
                <div>
                  <label htmlFor="storeName" className="block text-sm font-semibold text-gray-700 mb-2">
                    Nama Toko *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Store className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="storeName"
                      name="storeName"
                      type="text"
                      value={formData.storeName}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white hover:border-gray-400 ${
                        validationErrors.storeName ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-green-500 focus:border-green-500"
                      }`}
                      placeholder="Contoh: Apotek Sehat"
                    />
                  </div>
                  {validationErrors.storeName && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.storeName}</p>
                    </div>
                  )}
                </div>

                {/* Alamat Bisnis */}
                <div>
                  <label htmlFor="businessAddress" className="block text-sm font-semibold text-gray-700 mb-2">
                    Alamat Bisnis *
                  </label>
                  <div className="relative">
                    <div className="absolute top-0 left-0 pl-4 pt-4 pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <textarea
                      id="businessAddress"
                      name="businessAddress"
                      rows={3}
                      value={formData.businessAddress}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white resize-none hover:border-gray-400 ${
                        validationErrors.businessAddress ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-green-500 focus:border-green-500"
                      }`}
                      placeholder="Alamat lengkap toko/bisnis Anda"
                    />
                  </div>
                  {validationErrors.businessAddress && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.businessAddress}</p>
                    </div>
                  )}
                </div>

                {/* Deskripsi */}
                <div>
                  <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                    Deskripsi Toko *
                  </label>
                  <div className="relative">
                    <div className="absolute top-0 left-0 pl-4 pt-4 pointer-events-none">
                      <FileText className="h-5 w-5 text-gray-400" />
                    </div>
                    <textarea
                      id="description"
                      name="description"
                      rows={3}
                      value={formData.description}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white resize-none hover:border-gray-400 ${
                        validationErrors.description ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300 focus:ring-green-500 focus:border-green-500"
                      }`}
                      placeholder="Ceritakan tentang toko Anda..."
                    />
                  </div>
                  {validationErrors.description && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.description}</p>
                    </div>
                  )}
                </div>

                {/* Upload Dokumen */}
                <div>
                  <label htmlFor="documents" className="block text-sm font-semibold text-gray-700 mb-2">
                    Dokumen Legal * (KTP, SIUP, NPWP, dll)
                  </label>
                  <div className="mt-1">
                    <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 hover:border-gray-400 ${validationErrors.documents ? "border-red-300 bg-red-50" : "border-gray-300 bg-white"}`}>
                      <Upload className="mx-auto h-10 w-10 text-gray-400 mb-3" />
                      <p className="text-gray-700 font-medium mb-1">Klik untuk upload atau drag & drop file</p>
                      <p className="text-sm text-gray-500">PDF, JPG, PNG hingga 10MB</p>
                      <input id="documents" name="documents" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" />
                      <label
                        htmlFor="documents"
                        className="mt-4 inline-flex items-center px-6 py-3 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 cursor-pointer transition-all duration-200 transform hover:scale-105"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Pilih File
                      </label>
                    </div>
                  </div>

                  {/* Uploaded Files List */}
                  {formData.documents.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {formData.documents.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-green-100 border border-green-200 rounded-xl">
                          <div className="flex items-center space-x-3">
                            <FileText className="h-5 w-5 text-green-600" />
                            <span className="text-sm font-medium text-gray-700">{file.name}</span>
                          </div>
                          <button type="button" onClick={() => removeDocument(index)} className="text-red-600 hover:text-red-800 font-medium text-sm hover:bg-red-100 px-2 py-1 rounded transition-colors duration-200">
                            Hapus
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {validationErrors.documents && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{validationErrors.documents}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full flex justify-center items-center space-x-3 py-4 px-6 border border-transparent rounded-xl shadow-lg text-lg font-semibold text-white transition-all duration-200 transform ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 active:scale-95"
                }`}
              >
                {loading && <Loader2 className="h-6 w-6 animate-spin" />}
                <span>{loading ? "Mendaftar..." : "Daftar Sebagai Vendor"}</span>
                {!loading && <CheckCircle className="h-6 w-6" />}
              </button>
            </div>
          </form>

          {/* Alternative */}
          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">Atau</span>
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/auth/register"
                className="w-full flex justify-center items-center py-3 px-6 border border-gray-300 rounded-xl shadow-sm text-base font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 transform hover:scale-105"
              >
                Daftar sebagai User Biasa
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
