import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 10000
});

export const getTransactions = () =>
  api.get("/transactions");

export const addTransaction = (data) =>
  api.post("/transactions", data);

export const deleteTransaction = (id) =>
  api.delete(`/transactions/${id}`);

export const updateTransaction = (id, data) =>
  api.put(`/transactions/${id}`, data);

export const getInvestments = () =>
  api.get("/investments");

export const addInvestment = (data) =>
  api.post("/investments", data);

export const deleteInvestment = (id) =>
  api.delete(`/investments/${id}`);

export const updateInvestment = (id, data) =>
  api.put(`/investments/${id}`, data);

export const getSettings = () =>
  api.get("/settings");

export const updateSettings = (data) =>
  api.put("/settings", data);

export const getAnalytics = () =>
  api.get("/analytics");

export default api;
