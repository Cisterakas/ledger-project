import { apiRequest } from "./apiClient";

export async function getTransactions(params = {}) {
  const response = await apiRequest("/transactions", { params });
  return response.data || [];
}

export async function createTransaction(payload) {
  const response = await apiRequest("/transactions", {
    method: "POST",
    body: payload,
  });
  return response;
}

export async function updateTransaction(id, payload) {
  const response = await apiRequest(`/transactions/${id}`, {
    method: "PUT",
    body: payload,
  });
  return response;
}

export async function deleteTransaction(id) {
  return apiRequest(`/transactions/${id}`, {
    method: "DELETE",
  });
}
