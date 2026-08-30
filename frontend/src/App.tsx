import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import {
  Home,
  About,
  Store,
  Login,
  Register,
  Admin,
  OwnerDashboard,
} from "./pages";
import Header from "./components/Header";
import { useAppSelector } from "./app/hooks";

// Protected route component for role-based access
const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: string[];
}) => {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans antialiased">
      <Header />

      <main className="pb-12">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/stores" element={<Store />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Route */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["adminUser"]}>
                <Admin />
              </ProtectedRoute>
            }
          />

          {/* Store Owner Route */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute allowedRoles={["storeOwner"]}>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
