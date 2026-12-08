import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const authApi = {
  register: (payload) => api.post("/user/register", payload),
  login: (payload) => api.post("/user/login", payload),
  currentUser: () => api.get("/user/me"),
  logout: () => api.post("/user/logout"),
  updateProfile: (payload) => api.put("/user/profile", payload),
  changePassword: (payload) => api.put("/user/password", payload),
  updatePreferences: (payload) => api.put("/user/preferences", payload),
  deleteAccount: (password) => api.delete("/user/account", { data: { password } }),
  requestPasswordReset: (email) => api.post("/user/forgot-password", { email }),
  resetPassword: (token, password) => api.post("/user/reset-password", { token, password }),
};

export const categoryApi = {
  list: () => api.get("/category/get"),
  create: (payload) => api.post("/category/add", payload),
  update: (id, payload) => api.put(`/category/update/${id}`, payload),
  remove: (id) => api.delete(`/category/delete/${id}`),
};

export const transactionApi = {
  list: () => api.get("/transaction/get"),
  create: (payload) => api.post("/transaction/add", payload),
  update: (id, payload) => api.put(`/transaction/update/${id}`, payload),
  remove: (id) => api.delete(`/transaction/delete/${id}`),
};

export const budgetApi = {
  list: () => api.get("/budget/get"),
  create: (payload) => api.post("/budget/add", payload),
  update: (id, payload) => api.put(`/budget/update/${id}`, payload),
  remove: (id) => api.delete(`/budget/delete/${id}`),
};

export const savingsGoalApi = {
  list: () => api.get("/savings-goals/get"),
  create: (payload) => api.post("/savings-goals/add", payload),
  update: (id, payload) => api.put(`/savings-goals/update/${id}`, payload),
  contribute: (id, amount) => api.post(`/savings-goals/${id}/contribute`, { amount }),
  remove: (id) => api.delete(`/savings-goals/delete/${id}`),
};

export const getApiError = (error, fallback = "Something went wrong. Please try again.") =>
  error.response?.data?.message || fallback;

export default api;
