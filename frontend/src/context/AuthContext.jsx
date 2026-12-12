/**
 * Authentication Context managing JWT tokens and current user profile.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    const token = localStorage.getItem("fitzone_access");
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await axiosClient.get("/profile/");
      setUser(data);
      return data;
    } catch {
      localStorage.removeItem("fitzone_access");
      localStorage.removeItem("fitzone_refresh");
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const login = async (username, password) => {
    const { data } = await axiosClient.post("/auth/login/", {
      username,
      password,
    });
    localStorage.setItem("fitzone_access", data.access);
    localStorage.setItem("fitzone_refresh", data.refresh);
    const profile = await fetchProfile();
    return profile;
  };

  const register = async (payload) => {
    const { data } = await axiosClient.post("/auth/register/", payload);
    localStorage.setItem("fitzone_access", data.access);
    localStorage.setItem("fitzone_refresh", data.refresh);
    const profile = await fetchProfile();
    return profile;
  };

  const logout = () => {
    localStorage.removeItem("fitzone_access");
    localStorage.removeItem("fitzone_refresh");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshProfile: fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
