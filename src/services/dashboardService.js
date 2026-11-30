import { apiRequest } from "./apiClient";

export async function getDashboardSummary() {
  const response = await apiRequest("/dashboard");
  return response.data;
}

export async function checkApiHealth() {
  return apiRequest("/health");
}
