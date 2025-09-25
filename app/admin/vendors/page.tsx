"use client";
import { useState, useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { vendorsAPI } from "../../../lib/api";
import { Store, Search, Filter, CheckCircle, XCircle, Eye, Edit, Trash2, Calendar, MapPin, Phone, Mail, Clock } from "lucide-react";

interface Vendor {
  _id: string;
  storeName: string;
  storeDescription: string;
  businessAddress: string;
  businessPhone: string;
  businessLicense: string;
  bankAccount?: {
    accountNumber?: string;
    bankName?: string;
    accountHolder?: string;
  };
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function VendorManagement() {
  const { user } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "approved" | "pending">("all");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchVendors();
  }, []);

  useEffect(() => {
    filterVendors();
  }, [vendors, searchTerm, statusFilter]);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const response = await vendorsAPI.getAll();
      setVendors(response.data.vendors || []);
    } catch (err: any) {
      setError("Gagal memuat data vendor");
      console.error("Fetch vendors error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterVendors = () => {
    let filtered = vendors;

    if (searchTerm) {
      filtered = filtered.filter(
        (vendor) => vendor.storeName.toLowerCase().includes(searchTerm.toLowerCase()) || vendor.userId.name.toLowerCase().includes(searchTerm.toLowerCase()) || vendor.userId.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((vendor) => {
        if (statusFilter === "approved") return vendor.isApproved;
        if (statusFilter === "pending") return !vendor.isApproved;
        return true;
      });
    }

    setFilteredVendors(filtered);
  };

  const handleApproveVendor = async (vendorId: string) => {
    try {
      await vendorsAPI.approve(vendorId);
      fetchVendors();
    } catch (err: any) {
      setError("Gagal menyetujui vendor");
    }
  };

  const handleRejectVendor = async (vendorId: string) => {
    if (!confirm("Apakah Anda yakin ingin menolak vendor ini?")) return;

    try {
      // Implementasi reject vendor jika ada API
      // await vendorsAPI.reject(vendorId);
      fetchVendors();
    } catch (err: any) {
      setError("Gagal menolak vendor");
    }
  };

  const openVendorModal = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setShowModal(true);
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
          <p className="text-gray-600">Anda tidak memiliki akses ke halaman ini.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data vendor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manajemen Vendor</h1>
              <p className="mt-1 text-sm text-gray-600">Kelola semua vendor yang terdaftar di platform</p>
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={fetchVendors} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">
                Refresh Data
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari vendor..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <select
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "approved" | "pending")}
              >
                <option value="all">Semua Status</option>
                <option value="approved">Disetujui</option>
                <option value="pending">Menunggu Persetujuan</option>
              </select>
            </div>

            <div className="text-sm text-gray-600 flex items-center">Total: {filteredVendors.length} vendor</div>
          </div>
        </div>

        {/* Vendors Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kontak</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Daftar</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredVendors.map((vendor) => (
                  <tr key={vendor._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Store className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{vendor.storeName}</div>
                          <div className="text-sm text-gray-500">{vendor.userId.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{vendor.userId.email}</div>
                      <div className="text-sm text-gray-500">{vendor.businessPhone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {vendor.isApproved ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Disetujui
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <Clock className="h-3 w-3 mr-1" />
                          Menunggu
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(vendor.createdAt).toLocaleDateString("id-ID")}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openVendorModal(vendor)}
                          className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                          title="Lihat Detail Lengkap Vendor (Info Toko, Pemilik, Kontak, Bank)"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {!vendor.isApproved && (
                          <>
                            <button onClick={() => handleApproveVendor(vendor._id)} className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded-lg transition-colors duration-200" title="Setujui Pendaftaran Vendor">
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button onClick={() => handleRejectVendor(vendor._id)} className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors duration-200" title="Tolak Pendaftaran Vendor">
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredVendors.length === 0 && (
            <div className="text-center py-12">
              <Store className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Tidak ada vendor yang ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* Vendor Detail Modal */}
      {showModal && selectedVendor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Detail Vendor</h3>
                <p className="text-sm text-gray-500">Informasi lengkap vendor {selectedVendor.storeName}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="px-6 py-4 space-y-6">
              {/* Store Info */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Informasi Toko</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <p>
                    <span className="font-medium">Nama Toko:</span> {selectedVendor.storeName}
                  </p>
                  <p>
                    <span className="font-medium">Deskripsi:</span> {selectedVendor.storeDescription || "Belum diisi"}
                  </p>
                  <p>
                    <span className="font-medium">Lisensi Bisnis:</span> {selectedVendor.businessLicense || "Belum diisi"}
                  </p>
                </div>
              </div>

              {/* Owner Info */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Informasi Pemilik</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <p>
                    <span className="font-medium">Nama:</span> {selectedVendor.userId.name}
                  </p>
                  <p>
                    <span className="font-medium">Email:</span> {selectedVendor.userId.email}
                  </p>
                </div>
              </div>

              {/* Contact Info */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Kontak & Alamat</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 text-gray-400 mr-2" />
                    <span>{selectedVendor.businessPhone || "Belum diisi"}</span>
                  </div>
                  <div className="flex items-start">
                    <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                    <span>{selectedVendor.businessAddress}</span>
                  </div>
                </div>
              </div>

              {/* Bank Info */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Informasi Bank</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  {selectedVendor.bankAccount ? (
                    <>
                      <p>
                        <span className="font-medium">Bank:</span> {selectedVendor.bankAccount.bankName || "Belum diisi"}
                      </p>
                      <p>
                        <span className="font-medium">No. Rekening:</span> {selectedVendor.bankAccount.accountNumber || "Belum diisi"}
                      </p>
                      <p>
                        <span className="font-medium">Nama Pemegang:</span> {selectedVendor.bankAccount.accountHolder || "Belum diisi"}
                      </p>
                    </>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-500 text-sm">Informasi bank belum dilengkapi</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Status & Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-600 mr-2">Status:</span>
                  {selectedVendor.isApproved ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Disetujui
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      <Clock className="h-3 w-3 mr-1" />
                      Menunggu Persetujuan
                    </span>
                  )}
                </div>

                {!selectedVendor.isApproved && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        handleApproveVendor(selectedVendor._id);
                        setShowModal(false);
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                    >
                      Setujui
                    </button>
                    <button
                      onClick={() => {
                        handleRejectVendor(selectedVendor._id);
                        setShowModal(false);
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
                    >
                      Tolak
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
