import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import DataTable, { type Column } from "../../components/DataTable";
import AddUserModal from "../../components/AddUserModal";
import AddStoreModal from "../../components/AddStoreModal";
import StarRating from "../../components/StarRating";

interface UserRow {
  id: string;
  name: string;
  email: string;
  address: string;
  role: string;
  rating?: number | null;
}

interface StoreRow {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerName?: string;
  ownerEmail?: string;
  rating: number;
}

export const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"users" | "stores">("users");

  // Dashboard Stats
  const [stats, setStats] = useState({ users: 0, stores: 0, ratings: 0 });

  // Data lists
  const [usersList, setUsersList] = useState<UserRow[]>([]);
  const [storesList, setStoresList] = useState<StoreRow[]>([]);

  // Modals state
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, storesRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAdminStores(),
      ]);

      setStats(statsRes.data || { users: 0, stores: 0, ratings: 0 });
      setUsersList(usersRes.data || []);
      setStoresList(storesRes.data || []);
    } catch (err: any) {
      setError(err.message || "Failed to load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // User Columns
  const userColumns: Column<UserRow>[] = [
    { key: "name", label: "Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    { key: "address", label: "Address", sortable: true },
    {
      key: "role",
      label: "Role",
      sortable: true,
      render: (user) => {
        const roleColors: Record<string, string> = {
          adminUser: "bg-purple-100 text-purple-800 border-purple-200",
          storeOwner: "bg-blue-100 text-blue-800 border-blue-200",
          normalUser: "bg-emerald-100 text-emerald-800 border-emerald-200",
        };
        const roleLabels: Record<string, string> = {
          adminUser: "Admin",
          storeOwner: "Store Owner",
          normalUser: "Normal User",
        };
        return (
          <span
            className={`px-2 py-0.5 text-xs rounded border font-medium ${
              roleColors[user.role] || "bg-gray-100 text-gray-800"
            }`}
          >
            {roleLabels[user.role] || user.role}
          </span>
        );
      },
    },
    {
      key: "rating",
      label: "Store Rating (Owners)",
      sortable: true,
      render: (user) => {
        if (user.role !== "storeOwner") {
          return <span className="text-gray-400 text-xs">N/A</span>;
        }
        if (user.rating === null || user.rating === undefined) {
          return <span className="text-gray-400 text-xs">No store</span>;
        }
        return (
          <div className="flex items-center gap-1">
            <span className="font-bold text-xs">{user.rating.toFixed(1)}</span>
            <StarRating rating={user.rating} size="sm" />
          </div>
        );
      },
    },
  ];

  // Store Columns
  const storeColumns: Column<StoreRow>[] = [
    { key: "name", label: "Store Name", sortable: true },
    { key: "email", label: "Store Email", sortable: true },
    { key: "address", label: "Address", sortable: true },
    {
      key: "ownerEmail",
      label: "Owner Email",
      sortable: true,
      render: (store) => store.ownerEmail || store.ownerName || "-",
    },
    {
      key: "rating",
      label: "Overall Rating",
      sortable: true,
      render: (store) => (
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-sm">
            {Number(store.rating || 0).toFixed(1)}
          </span>
          <StarRating rating={Number(store.rating || 0)} size="sm" />
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          System Administrator Dashboard
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Monitor system metrics, manage registered users, and register stores.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 text-xs bg-red-50 text-red-700 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Total Users
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-2">
            {loading ? "..." : stats.users}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Total Registered Stores
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-2">
            {loading ? "..." : stats.stores}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Total Submitted Ratings
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-2">
            {loading ? "..." : stats.ratings}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab("users")}
          className={`py-2.5 px-4 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === "users"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Users Management ({usersList.length})
        </button>
        <button
          onClick={() => setActiveTab("stores")}
          className={`py-2.5 px-4 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === "stores"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Stores Management ({storesList.length})
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "users" ? (
        <DataTable
          columns={userColumns}
          data={usersList}
          searchPlaceholder="Search users by name, email, address..."
          roleFilterKey="role"
          actions={
            <button
              onClick={() => setIsAddUserOpen(true)}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-2xs transition-colors"
            >
              + Add User
            </button>
          }
          emptyMessage="No users registered in system."
        />
      ) : (
        <DataTable
          columns={storeColumns}
          data={storesList}
          searchPlaceholder="Search stores by name, email, address..."
          actions={
            <button
              onClick={() => setIsAddStoreOpen(true)}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-2xs transition-colors"
            >
              + Add Store
            </button>
          }
          emptyMessage="No stores registered in system."
        />
      )}

      {/* Modals */}
      {isAddUserOpen && (
        <AddUserModal
          onClose={() => setIsAddUserOpen(false)}
          onSuccess={fetchDashboardData}
        />
      )}

      {isAddStoreOpen && (
        <AddStoreModal
          onClose={() => setIsAddStoreOpen(false)}
          onSuccess={fetchDashboardData}
        />
      )}
    </div>
  );
};

export default Admin;
