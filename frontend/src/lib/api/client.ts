import axios from "axios";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ?? "";

// In-memory access token (never persisted to storage)
let accessToken: string | null = null;

// Token refresh listeners — called whenever the access token is refreshed
type TokenRefreshListener = (newToken: string) => void;
const tokenRefreshListeners: TokenRefreshListener[] = [];

export function onTokenRefresh(listener: TokenRefreshListener): () => void {
  tokenRefreshListeners.push(listener);
  return () => {
    const idx = tokenRefreshListeners.indexOf(listener);
    if (idx >= 0) tokenRefreshListeners.splice(idx, 1);
  };
}

function notifyTokenRefresh(token: string) {
  tokenRefreshListeners.forEach((fn) => fn(token));
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refresh_token");
}

export function setRefreshToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("refresh_token", token);
  } else {
    localStorage.removeItem("refresh_token");
  }
}

export function clearTokens() {
  setAccessToken(null);
  setRefreshToken(null);
}

// --- Snake/camel case conversion (applied automatically by interceptors) ---

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}

function convertKeys(
  obj: unknown,
  keyFn: (key: string) => string
): unknown {
  if (Array.isArray(obj)) {
    return obj.map((item) => convertKeys(item, keyFn));
  }
  if (obj !== null && typeof obj === "object" && !(obj instanceof Date)) {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      result[keyFn(key)] = convertKeys(value, keyFn);
    }
    return result;
  }
  return obj;
}

function isRestEndpoint(url: string | undefined): boolean {
  return !!url && url.includes("/rest/v1/");
}

const apiClient = axios.create({
  baseURL: SUPABASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: attach apikey/auth headers + camelCase→snake_case body
apiClient.interceptors.request.use((config) => {
  config.headers.set("apikey", SUPABASE_PUBLISHABLE_KEY);

  const token = getAccessToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  // Convert outbound request bodies from camelCase to snake_case for REST endpoints
  if (config.data && isRestEndpoint(config.url)) {
    config.data = convertKeys(config.data, camelToSnake);
  }

  return config;
});

// Response interceptor: handle 401 with token refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token!);
    }
  });
  failedQueue = [];
}

/**
 * Proactively refresh the access token using the stored refresh token.
 * Returns the new access token, or null if refresh failed.
 * Used by the realtime client to recover from expired JWT errors.
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  isRefreshing = true;
  try {
    const response = await axios.post(
      `${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,
      { refresh_token: refreshToken },
      {
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const { access_token, refresh_token } = response.data;
    setAccessToken(access_token);
    setRefreshToken(refresh_token);
    notifyTokenRefresh(access_token);
    processQueue(null, access_token);
    return access_token;
  } catch (refreshError) {
    processQueue(refreshError, null);
    return null;
  } finally {
    isRefreshing = false;
  }
}

// Response interceptor: snake_case→camelCase for REST responses + 401 token refresh
apiClient.interceptors.response.use(
  (response) => {
    // Convert inbound response data from snake_case to camelCase for REST endpoints
    if (response.data && isRestEndpoint(response.config.url)) {
      response.data = convertKeys(response.data, snakeToCamel);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh on 401, and not for auth endpoints themselves
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/v1/token")
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Queue this request until the refresh completes
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.set("Authorization", `Bearer ${token}`);
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      isRefreshing = false;
      clearTokens();
      const pathname = typeof window !== "undefined" ? window.location.pathname : "";
      if (pathname && pathname !== "/" && pathname !== "/reset-password") {
        window.location.href = "/";
      }
      return Promise.reject(error);
    }

    try {
      const response = await axios.post(
        `${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,
        { refresh_token: refreshToken },
        {
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      const { access_token, refresh_token } = response.data;
      setAccessToken(access_token);
      setRefreshToken(refresh_token);
      notifyTokenRefresh(access_token);
      processQueue(null, access_token);

      originalRequest.headers.set("Authorization", `Bearer ${access_token}`);
      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      clearTokens();
      const pathname = typeof window !== "undefined" ? window.location.pathname : "";
      if (pathname && pathname !== "/" && pathname !== "/reset-password") {
        window.location.href = "/";
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;
