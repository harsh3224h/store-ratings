import React from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";

export const Home: React.FC = () => {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  return (
    <div className=".header-screen bg-gray-50 flex flex-col justify-between">
      {/* Hero Section */}
      <div className="max-w-5xl mx-auto px-4 py-16 text-center flex-1 flex flex-col items-center justify-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4">
          Discover & Rate Registered Stores
        </h1>
        <p className="text-base sm:text-lg text-gray-600 max-w-2xl mb-8">
          A platform for users to rate stores from 1 to 5 stars, for store
          owners to monitor customer feedback, and for administrators to manage
          system operations.
        </p>

        {isAuthenticated && user ? (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/stores"
              className="px-6 py-3 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              Browse All Stores
            </Link>
            {user.role === "adminUser" && (
              <Link
                to="/admin"
                className="px-6 py-3 text-sm font-semibold text-purple-700 bg-purple-100 hover:bg-purple-200 border border-purple-300 rounded-lg transition-colors"
              >
                Go to Admin Dashboard
              </Link>
            )}
            {user.role === "storeOwner" && (
              <Link
                to="/owner"
                className="px-6 py-3 text-sm font-semibold text-blue-700 bg-blue-100 hover:bg-blue-200 border border-blue-300 rounded-lg transition-colors"
              >
                Go to Owner Dashboard
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="px-6 py-3 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 text-sm font-semibold text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors"
            >
              Log In
            </Link>
          </div>
        )}

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-left w-full">
          <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-2xs">
            <div className="text-emerald-600 font-bold text-lg mb-2">
              ★ Ratings (1 to 5 Stars)
            </div>
            <p className="text-sm text-gray-600">
              Submit ratings for any registered store. Modify your rating
              anytime as your experience changes.
            </p>
          </div>

          <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-2xs">
            <div className="text-blue-600 font-bold text-lg mb-2">
              🏪 Store Owners
            </div>
            <p className="text-sm text-gray-600">
              Store owners get access to a custom dashboard displaying overall
              average ratings and user feedback details.
            </p>
          </div>

          <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-2xs">
            <div className="text-purple-600 font-bold text-lg mb-2">
              🛡 System Administrators
            </div>
            <p className="text-sm text-gray-600">
              Full admin controls for monitoring user & store metrics, creating
              new users, and registering stores.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 border-t border-gray-200 bg-white text-center text-xs text-gray-500">
        Store Ratings Platform &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default Home;
