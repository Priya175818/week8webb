import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    api.get("/auth/me").then(r => setUser(r.data.user)).catch(() => setUser(null)).finally(() => setChecking(false));
  }, []);
  const login = async credentials => { const r = await api.post("/auth/login", credentials); setUser(r.data.user); };
  const signup = async details => { const r = await api.post("/auth/signup", details); setUser(r.data.user); };
  const logout = async () => { try { await api.post("/auth/logout"); } finally { setUser(null); } };
  return <AuthContext.Provider value={{ user, checking, login, signup, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
