const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

/**
 * Structured error returned by the Laravel REST API.
 * Preserves HTTP status codes (422, 409, 500, etc.) and Laravel field validation errors.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, errors = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Central HTTP/JSON client shared by all frontend services.
 * Best practice: never call fetch() directly inside React UI components.
 */
export async function apiRequest(path, { method = "GET", body, params, signal } = {}) {
  const url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  let response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (networkError) {
    if (networkError?.name === "AbortError") {
      throw networkError;
    }

    throw new ApiError(
      `Cannot reach Laravel API at ${API_BASE_URL}. Make sure "php artisan serve" is running on Port 8000.`,
      { status: 0 },
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const message =
      payload?.message ||
      `Request failed with HTTP status ${response.status}.`;
    throw new ApiError(message, {
      status: response.status,
      errors: payload?.errors || {},
    });
  }

  return payload;
}

export { API_BASE_URL };
