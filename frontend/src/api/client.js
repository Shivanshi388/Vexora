const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

let cachedOnlineStatus = null;

/**
 * Lightweight fetch wrapper for FastAPI integration.
 * Automatically attaches JWT bearer token when present.
 * Throws structured errors so callers can surface feedback or fall back to demo data.
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('vexora_token');
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout ?? 4500);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Request failed (${response.status})`;
      try {
        const errJson = await response.json();
        detail = errJson.detail || errJson.message || detail;
      } catch {
        // non-JSON error body
      }
      const error = new Error(detail);
      error.status = response.status;
      throw error;
    }

    cachedOnlineStatus = true;
    if (response.status === 204) return null;
    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError' || err instanceof TypeError) {
      cachedOnlineStatus = false;
      const netErr = new Error('FastAPI backend unreachable — using demo data.');
      netErr.isOffline = true;
      throw netErr;
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function isApiOnline() {
  return cachedOnlineStatus;
}

export async function checkBackendHealth() {
  try {
    await apiRequest('/health', { method: 'GET', timeout: 2000 });
    return true;
  } catch {
    return false;
  }
}

