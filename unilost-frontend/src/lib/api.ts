const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:5000/api/v1";

const ACCESS_TOKEN_KEY = "unilost_access_token";
const REFRESH_TOKEN_KEY = "unilost_refresh_token";

export interface AuthUser {
  _id: string;
  fullName: string;
  email: string;
  studentId: string;
  university: string;
  department: string;
  semester: string;
  phoneNumber: string;
  role: "student" | "admin" | "super_admin";
  avatar?: { url: string; publicId: string };
  isEmailVerified: boolean;
  isSuspended: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: { field?: string; message?: string }[];
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  studentId: string;
  university: string;
  department: string;
  semester: string;
  phoneNumber: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponseData {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly fieldErrors: { field?: string; message?: string }[];

  constructor(
    message: string,
    status: number,
    fieldErrors: { field?: string; message?: string }[] = []
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAuthTokens(
  accessToken: string | null,
  refreshToken?: string | null
): void {
  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
  if (refreshToken !== undefined) {
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } else {
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  }
}

export function clearAuthTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefreshTokens(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const storedRefresh = getRefreshToken();
      const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(
          storedRefresh ? { refreshToken: storedRefresh } : {}
        ),
      });
      if (!response.ok) return false;
      const json = (await response.json()) as ApiEnvelope<{
        accessToken: string;
        refreshToken: string;
      }>;
      if (json.data?.accessToken) {
        setAuthTokens(json.data.accessToken, json.data.refreshToken);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  retryOnAuthFailure = true
): Promise<ApiEnvelope<T>> {
  const token = getAccessToken();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiRequestError(
      "Cannot reach the UniLost backend server at http://localhost:5000. Make sure unilost-backend is running.",
      0
    );
  }

  if (
    response.status === 401 &&
    retryOnAuthFailure &&
    !endpoint.startsWith("/auth/login") &&
    !endpoint.startsWith("/auth/register") &&
    !endpoint.startsWith("/auth/refresh-token")
  ) {
    const refreshed = await tryRefreshTokens();
    if (refreshed) {
      return request<T>(endpoint, options, false);
    }
    clearAuthTokens();
  }

  const payload = (await response.json().catch(() => ({}))) as Partial<
    ApiEnvelope<T>
  >;

  if (!response.ok) {
    throw new ApiRequestError(
      payload?.message || `Request failed (${response.status})`,
      response.status,
      payload?.errors ?? []
    );
  }

  return payload as ApiEnvelope<T>;
}

export const unilostApi = {
  health: () => request<{ status: string }>("/health", {}, false),
  auth: {
    register: (body: RegisterPayload) =>
      request<AuthResponseData>(
        "/auth/register",
        { method: "POST", body: JSON.stringify(body) },
        false
      ),
    login: (body: LoginPayload) =>
      request<AuthResponseData>(
        "/auth/login",
        { method: "POST", body: JSON.stringify(body) },
        false
      ),
    logout: () =>
      request<Record<string, never>>(
        "/auth/logout",
        {
          method: "POST",
          body: JSON.stringify({ refreshToken: getRefreshToken() ?? undefined }),
        },
        false
      ),
    refresh: () => tryRefreshTokens(),
  },
  users: {
    me: () => request<{ user: AuthUser }>("/users/me"),
    updateMe: (body: {
      fullName?: string;
      university?: string;
      department?: string;
      semester?: string;
      phoneNumber?: string;
    }) =>
      request<{ user: AuthUser }>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
  },
  lostItems: {
    list: (query = "") => request(`/lost-items${query}`),
    get: (id: string) => request(`/lost-items/${id}`),
    create: (body: FormData | Record<string, unknown>) =>
      request("/lost-items", {
        method: "POST",
        body: body instanceof FormData ? body : JSON.stringify(body),
      }),
    remove: (id: string) => request(`/lost-items/${id}`, { method: "DELETE" }),
  },
  foundItems: {
    list: (query = "") => request(`/found-items${query}`),
    get: (id: string) => request(`/found-items/${id}`),
    create: (body: FormData | Record<string, unknown>) =>
      request("/found-items", {
        method: "POST",
        body: body instanceof FormData ? body : JSON.stringify(body),
      }),
    remove: (id: string) => request(`/found-items/${id}`, { method: "DELETE" }),
  },
  matching: {
    list: (query = "") => request(`/matching${query}`),
    updateStatus: (id: string, status: string) =>
      request(`/matching/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
  },
  claims: {
    create: (body: FormData | Record<string, unknown>) =>
      request("/claims", {
        method: "POST",
        body: body instanceof FormData ? body : JSON.stringify(body),
      }),
    myClaims: () => request("/claims/my-claims"),
    received: () => request("/claims/received"),
    approve: (id: string, reviewNote?: string) =>
      request(`/claims/${id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ reviewNote }),
      }),
    reject: (id: string, reviewNote?: string) =>
      request(`/claims/${id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reviewNote }),
      }),
  },
  notifications: {
    list: () => request("/notifications"),
    markRead: (id: string) =>
      request(`/notifications/${id}/read`, { method: "PATCH" }),
    markAllRead: () =>
      request("/notifications/mark-all-read", { method: "PATCH" }),
    remove: (id: string) =>
      request(`/notifications/${id}`, { method: "DELETE" }),
  },
  admin: {
    analytics: () => request("/admin/analytics"),
    users: (query = "") => request(`/admin/users${query}`),
  },
};
