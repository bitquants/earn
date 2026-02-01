import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API functions
export const authAPI = {
  getNonce: () => api.get("/auth/nonce"),
  verify: (message: string, signature: string) =>
    api.post("/auth/verify", { message, signature }),
  logout: () => api.post("/auth/logout"),
};

export const strategiesAPI = {
  getAll: () => api.get("/strategies"),
  getById: (id: string) => api.get(`/strategies/${id}`),
  getHistory: (id: string, days?: number) =>
    api.get(`/strategies/${id}/history?days=${days || 30}`),
};

export const depositsAPI = {
  getWallet: (strategyId: string) => api.get(`/deposits/wallet/${strategyId}`),
  createWallet: (strategyId: string) =>
    api.post("/deposits/wallet", { strategyId }),
  getDeposits: (page?: number, limit?: number) =>
    api.get(`/deposits?page=${page || 1}&limit=${limit || 20}`),
};

export const userAPI = {
  getPortfolio: () => api.get("/users/portfolio"),
  getEarnings: (days?: number) =>
    api.get(`/users/earnings?days=${days || 30}`),
  getProfile: () => api.get("/users/profile"),
};