import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchCurrentUser,
  loginUser,
  logoutSession,
  refreshSession,
  registerUser,
} from "../services/authApi.js";
import { AuthContext } from "./authContextValue.js";

const STORAGE_KEY = "hcl_auth_session";

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.tokens?.accessToken) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}

/**
 * Provides authentication state and actions across the application.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());
  const [isLoading, setIsLoading] = useState(() => Boolean(readStoredSession()));

  const saveSession = useCallback((nextSession) => {
    setSession(nextSession);
    writeStoredSession(nextSession);
  }, []);

  useEffect(() => {
    let active = true;
    const stored = readStoredSession();
    if (!stored?.tokens?.accessToken) {
      setIsLoading(false);
      return undefined;
    }

    async function hydrateSession() {
      try {
        const { user } = await fetchCurrentUser(stored.tokens.accessToken);
        if (active) {
          saveSession({ user, tokens: stored.tokens });
        }
      } catch {
        if (stored.tokens?.refreshToken) {
          try {
            const refreshed = await refreshSession(stored.tokens.refreshToken);
            if (active) {
              saveSession(refreshed);
            }
          } catch {
            if (active) {
              saveSession(null);
            }
          }
        } else if (active) {
          saveSession(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    hydrateSession();
    return () => {
      active = false;
    };
  }, [saveSession]);

  const login = useCallback(
    async (credentials) => {
      const result = await loginUser(credentials);
      saveSession(result);
      return result;
    },
    [saveSession],
  );

  const register = useCallback(
    async (payload, { autoSignIn = false } = {}) => {
      const result = await registerUser(payload);
      if (autoSignIn) {
        saveSession({ user: result.user, tokens: result.tokens });
      }
      return result;
    },
    [saveSession],
  );

  const completeAuth = useCallback(
    (result) => {
      if (result?.user && result?.tokens) {
        saveSession({ user: result.user, tokens: result.tokens });
      }
    },
    [saveSession],
  );

  const logout = useCallback(async () => {
    const refreshToken = session?.tokens?.refreshToken;
    saveSession(null);
    if (refreshToken) {
      try {
        await logoutSession(refreshToken);
      } catch {
        // Local session is already cleared; ignore revoke errors on sign-out
      }
    }
  }, [saveSession, session]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      tokens: session?.tokens ?? null,
      isAuthenticated: Boolean(session?.user && session?.tokens?.accessToken),
      isLoading,
      login,
      register,
      completeAuth,
      logout,
    }),
    [completeAuth, isLoading, login, logout, register, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
