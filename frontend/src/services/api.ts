const API_BASE_URL = "http://localhost:8000";

export function getAuthToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage =
      data.error || data.detail || data.message || "An error occurred";
    throw new Error(errorMessage);
  }

  return data as T;
}

export const api = {
  // Auth & Profile
  login: (credentials: any) =>
    request("/users/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  signup: (userData: any) =>
    request("/users/signup", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  getProfile: () => request("/users/me"),

  updatePassword: (passwords: { newPassword: string }) =>
    request("/users/update/password", {
      method: "POST",
      body: JSON.stringify(passwords),
    }),

  // Admin
  getAdminStats: () => request("/users/admin/get/data"),
  getAdminUsers: () => request("/users/admin/get/users"),
  getAdminStores: () => request("/users/admin/get/stores"),

  adminCreateUser: (userData: any) =>
    request("/users/admin/create/user", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  adminCreateStore: (storeData: any) =>
    request("/users/admin/create/store", {
      method: "POST",
      body: JSON.stringify(storeData),
    }),

  // Normal User Stores & Ratings
  getAllStores: () => request("/store/get"),

  submitRating: (data: { storeId: string; rating: number }) =>
    request("/store/new/rating", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateRating: (data: { storeId: string; newRating: number }) =>
    request("/store/update/rating", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Store Owner
  getOwnerStats: () => request("/owner/ratings"),
  getOwnerRatedUsers: () => request("/owner/users"),
};
