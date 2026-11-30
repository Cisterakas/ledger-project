import { apiRequest } from "./apiClient";

export async function getCategories(params = {}) {
  const response = await apiRequest("/categories", { params });
  return response.data || [];
}

export async function createCategory(payload) {
  const response = await apiRequest("/categories", {
    method: "POST",
    body: payload,
  });
  return response;
}

export async function updateCategory(id, payload) {
  const response = await apiRequest(`/categories/${id}`, {
    method: "PUT",
    body: payload,
  });
  return response;
}

export async function deleteCategory(id) {
  return apiRequest(`/categories/${id}`, {
    method: "DELETE",
  });
}
