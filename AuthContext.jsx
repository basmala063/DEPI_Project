// src/context/AuthContext.jsx
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  ROLE_HOME, loginRequest, registerRequest, getSession, saveSession, clearSession,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getSession);

  const start = useCallback((data) => { saveSession(data); setSession(data); return data.user; }, []);
  const login = useCallback(async (creds) => start(await loginRequest(creds)), [start]);
  const register = useCallback(async (info) => start(await registerRequest(info)), [start]);
  const logout = useCallback(() => { clearSession(); setSession(null); }, []);

  const value = useMemo(
    () => ({ user: session?.user ?? null, token: session?.token ?? null, login, register, logout }),
    [session, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// حماية صفحة: <RequireRole roles={['receptionist','doctor']}><ReceptionPage/></RequireRole>
export function RequireRole({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  return children;
}
