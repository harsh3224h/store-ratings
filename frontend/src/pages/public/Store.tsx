import React, { useEffect, useState, useMemo } from "react";
import { api } from "../../services/api";
import { StarRating } from "../../components/StarRating";
import { useAppSelector } from "../../app/hooks";
import { Link } from "react-router-dom";

export interface StoreItem {
  id: string;
  name: string;
  email: string;
  address: string;
  overallRating: number;
  userRating: number | null;
}

export const Store: React.FC = () => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const res = await api.getAllStores();
      setStores(res.data || []);
    } catch (err: any) {
      setError(err.message || "Failed to load stores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleRatingSubmit = async (storeId: string, rating: number, isUpdate: boolean) => {
    if (!isAuthenticated) {
      setMessage({ type: "error", text: "Please login to rate stores." });
      return;
    }

    try {
      setMessage(null);
      if (isUpdate) {
        await api.updateRating({ storeId, newRating: rating });
        setMessage({ type: "success", text: "Rating updated successfully!" });
      } else {
        await api.submitRating({ storeId, rating });
        setMessage({ type: "success", text: "Rating submitted successfully!" });
      }
      fetchStores();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to submit rating." });
    }
  };

  const filteredStores = useMemo(() => {
    if (!searchTerm.trim()) return stores;
    const term = searchTerm.toLowerCase();
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        s.address.toLowerCase().includes(term),
    );
  }, [stores, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Registered Stores
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Search stores by name or address and submit your ratings.
          </p>
        </div>

        <div className="w-full md:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by store name or address..."
            className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
          />
        </div>
      </div>

      {/* Global Alerts */}
      {message && (
        <div
          className={`mb-6 p-4 text-xs font-medium rounded-lg border flex items-center justify-between ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="font-bold ml-2">
            ✕
          </button>
        </div>
      )}

      {/* Loading & Error States */}
      {loading ? (
        <div className="py-16 text-center text-gray-500 text-sm">
          Loading stores...
        </div>
      ) : error ? (
        <div className="py-16 text-center text-red-600 text-sm">
          {error}
        </div>
      ) : filteredStores.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-lg border border-gray-200 text-gray-500 text-sm">
          No stores matching "{searchTerm}" found.
        </div>
      ) : (
        /* Store Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map((store) => {
            const hasUserRated = store.userRating !== null && store.userRating !== undefined;

            return (
              <div
                key={store.id}
                className="bg-white rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                      {store.name}
                    </h3>
                  </div>

                  <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
                    📍 {store.address}
                  </p>

                  {/* Overall Rating */}
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 mb-4 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        Overall Rating
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xl font-extrabold text-gray-900">
                          {Number(store.overallRating).toFixed(1)}
                        </span>
                        <StarRating rating={Number(store.overallRating)} size="sm" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rating Input / Display */}
                <div className="pt-4 border-t border-gray-100">
                  <div className="text-xs font-semibold text-gray-700 mb-2 flex items-center justify-between">
                    <span>Your Submitted Rating</span>
                    {hasUserRated && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-medium">
                        Submitted ({store.userRating} ★)
                      </span>
                    )}
                  </div>

                  {isAuthenticated ? (
                    <div>
                      <StarRating
                        rating={store.userRating || 0}
                        interactive={true}
                        onRate={(newRating) =>
                          handleRatingSubmit(store.id, newRating, hasUserRated)
                        }
                        size="md"
                      />
                      <p className="text-[11px] text-gray-400 mt-2">
                        {hasUserRated
                          ? "Click any star above to modify your rating."
                          : "Click stars to rate this store (1 to 5)."}
                      </p>
                    </div>
                  ) : (
                    <div className="text-xs text-gray-500">
                      <Link
                        to="/login"
                        className="text-emerald-600 font-semibold hover:underline"
                      >
                        Log in
                      </Link>{" "}
                      to rate this store.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Store;
