import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

// ─── Axios instance configuration ─────────────────────────────────────────

export const api: AxiosInstance = axios.create({
  baseURL: import.meta.env['VITE_API_BASE_URL'] ?? 'http://localhost:3001',
  // 10 seconds is generous for localhost but protects against hanging requests
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Retry configuration ───────────────────────────────────────────────────

// Retry logic only for GET requests — here's why:
// - GETs are idempotent: retrying can never cause double-checkouts or double-returns
// - POSTs are not idempotent: retrying /checkout could check out the same book twice
// - 4xx errors are client mistakes — retrying won't fix a bad request or a 404
// - Only retry on 5xx (server errors) and network failures like ECONNREFUSED
// - Never retry cancelled requests — they were aborted intentionally (e.g. search changed)

const MAX_RETRIES = 3;
const RETRY_BACKOFF_MS = [1000, 2000, 4000]; // exponential backoff

function shouldRetry(error: AxiosError, retryCount: number): boolean {
  if (retryCount >= MAX_RETRIES) return false;

  // Never retry intentionally cancelled requests (AbortSignal / React Query cancellation)
  if (axios.isCancel(error)) return false;

  // Never retry mutations — they have side effects
  const method = error.config?.method?.toUpperCase();
  if (method && method !== 'GET') return false;

  // Never retry 4xx — the problem is on our side and won't be fixed by retrying
  const status = error.response?.status;
  if (status && status >= 400 && status < 500) return false;

  // Retry on network errors and 5xx server errors
  return !error.response || error.response.status >= 500;
}

// Store retry count on the config so interceptors can read it
interface RetryableConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined;
    if (!config) return Promise.reject(error);

    const retryCount = config._retryCount ?? 0;

    if (!shouldRetry(error, retryCount)) {
      return Promise.reject(error);
    }

    config._retryCount = retryCount + 1;

    // Wait before retrying — gives transient server issues time to resolve
    const delayMs = RETRY_BACKOFF_MS[retryCount] ?? 4000;
    await new Promise((resolve) => setTimeout(resolve, delayMs));

    return api(config);
  },
);

export default api;
