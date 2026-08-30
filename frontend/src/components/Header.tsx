import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logout } from "../features/auth/authSlice";
import ChangePasswordModal from "./ChangePasswordModal";

export const Header: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case "adminUser":
        return "Admin";
      case "storeOwner":
        return "Store Owner";
      case "normalUser":
        return "User";
      default:
        return "";
    }
  };

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case "adminUser":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "storeOwner":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo / Title */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-700 bg-clip-text text-transparent">
              StoreRatings
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center gap-6">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? "text-emerald-700 font-semibold"
                    : "text-gray-600 hover:text-emerald-600"
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/stores"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? "text-emerald-700 font-semibold"
                    : "text-gray-600 hover:text-emerald-600"
                }`
              }
            >
              Stores
            </NavLink>

            {isAuthenticated && user?.role === "adminUser" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? "text-emerald-700 font-semibold"
                      : "text-gray-600 hover:text-emerald-600"
                  }`
                }
              >
                Admin Dashboard
              </NavLink>
            )}

            {isAuthenticated && user?.role === "storeOwner" && (
              <NavLink
                to="/owner"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? "text-emerald-700 font-semibold"
                      : "text-gray-600 hover:text-emerald-600"
                  }`
                }
              >
                Owner Dashboard
              </NavLink>
            )}
          </nav>

          {/* User Section / Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-xs font-semibold text-gray-800">
                    {user.name}
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${getRoleBadgeColor(
                      user.role,
                    )}`}
                  >
                    {getRoleLabel(user.role)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-md transition-colors"
                >
                  Change Password
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-medium text-gray-700 hover:text-emerald-700 border border-gray-300 hover:border-emerald-500 rounded-md transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-xs transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Password Change Modal */}
      {isPasswordModalOpen && (
        <ChangePasswordModal onClose={() => setIsPasswordModalOpen(false)} />
      )}
    </>
  );
};

export default Header;
