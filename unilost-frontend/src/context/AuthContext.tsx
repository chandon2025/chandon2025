import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
  unilostApi,
  type AuthUser,
  type LoginPayload,
  type RegisterPayload,
} from "../lib/api";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    const hasToken = Boolean(getAccessToken() || getRefreshToken());
    if (!hasToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await unilostApi.users.me();
      setUser(response.data.user);
    } catch {
      clearAuthTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const response = await unilostApi.auth.login(payload);
    setAuthTokens(response.data.accessToken, response.data.refreshToken);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const response = await unilostApi.auth.register(payload);
      setAuthTokens(response.data.accessToken, response.data.refreshToken);
      setUser(response.data.user);
      return response.data.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      if (getAccessToken()) {
        await unilostApi.auth.logout();
      }
    } catch {
      // Clear local session even if the server request fails
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const response = await unilostApi.users.me();
    setUser(response.data.user);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function getUserInitials(fullName?: string): string {
  if (!fullName) return "UL";
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "UL";
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatRoleLabel(role?: AuthUser["role"]): string {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Admin";
  return "Student";
}
