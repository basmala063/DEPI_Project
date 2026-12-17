/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback } from "react";
import { loginRequest, registerRequest } from "../services/authService";

const AuthContext = createContext(null);
const STORAGE_KEY = "mediqueue_auth";

// كل نوع مستخدم بيتحول للوحته بعد الدخول (راجع الأسماء مع Member 4 و5)
export const ROLE_HOME = {
  patient: "/my-booking",
  receptionist: "/reception",
  doctor: "/reception",
  admin: "/admin",
};

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { user: null, token: null };
  } catch {
    return { user: null, token: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStored);

  const persist = useCallback((data) => {
    setAuth(data);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
  }, []);

  const login = useCallback(async (creds) => {
    const data = await loginRequest(creds);
    persist(data);
    return data.user;
  }, [persist]);

  const register = useCallback(async (info) => {
    const data = await registerRequest(info);
    persist(data);
    return data.user;
  }, [persist]);

  const logout = useCallback(() => {
    setAuth({ user: null, token: null });
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }, []);

  const value = {
    user: auth.user,
    token: auth.token,
    role: auth.user?.role ?? null,
    isAuthenticated: !!auth.user,
    login, register, logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth لازم يتستخدم جوه AuthProvider");
  return ctx;
};
