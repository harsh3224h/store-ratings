import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import DataTable, { type Column } from "../../components/DataTable";
import StarRating from "../../components/StarRating";

interface RatedUserRow {
  userId: string;
  name: string;
  email: string;
  address: string;
  rating: number;
  updatedAt?: string;
}

export const OwnerDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    averageRating: 0,
    totalRatings: 0,
    storeName: "",
    storeId: "",
  });
  const [ratedUsers, setRatedUsers] = useState<RatedUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        api.getOwnerStats(),
        api.getOwnerRatedUsers(),
      ]);

      if (statsRes.data) {
        setStats({
          averageRating: statsRes.data.averageRating || 0,
          totalRatings: statsRes.data.totalRatings || 0,
          storeName: statsRes.data.storeName || "My Store",
          storeId: statsRes.data.storeId || "",
        });
      }

      setRatedUsers(usersRes.data || []);
    } catch (err: any) {
      setError(err.message || "Failed to load store owner dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns: Column<RatedUserRow>[] = [
    { key: "name", label: "User Name", sortable: true },
    { key: "email", label: "User Email", sortable: true },
    { key: "address", label: "User Address", sortable: true },
    {
      key: "rating",
      label: "Submitted Rating",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-sm text-amber-600">{row.rating} ★</span>
          <StarRating rating={row.rating} size="sm" />
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Store Owner Dashboard
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Monitor your store ratings and view customer rating submissions.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 text-xs bg-red-50 text-red-700 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Store Name
            </div>
            <div className="text-xl font-bold text-gray-900 mt-1">
              {loading ? "..." : stats.storeName || "No Store Registered"}
            </div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-700 rounded-lg font-semibold text-xs">
            Store Owner
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Average Rating
            </div>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-3xl font-extrabold text-gray-900">
                {loading ? "..." : Number(stats.averageRating).toFixed(1)}
              </span>
              <StarRating rating={Number(stats.averageRating)} size="md" />
            </div>
          </div>
          <div className="text-right text-xs text-gray-500">
            Based on <span className="font-bold text-gray-800">{stats.totalRatings}</span> rating(s)
          </div>
        </div>
      </div>

      {/* Rated Users Table */}
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900 mb-2">
          Customer Rating Submissions
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          List of users who submitted ratings for your store.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={ratedUsers}
        searchPlaceholder="Search customer ratings by name, email..."
        emptyMessage="No customer ratings submitted for your store yet."
      />
    </div>
  );
};

export default OwnerDashboard;
