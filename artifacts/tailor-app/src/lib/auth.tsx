import React, { createContext, useContext, useState, useEffect } from "react";
import { Owner } from "@workspace/api-client-react";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { queryClient } from "@/App";

interface AuthContextType {
  token: string | null;
  owner: Owner | null;
  login: (token: string, owner: Owner) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("tailor_token"));
  const [owner, setOwner] = useState<Owner | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem("tailor_token"));
    
    // We would ideally fetch /me here if we had the token but no owner, 
    // but the prompt says useGetMe query checks auth on app load.
    // For simplicity, we just manage the token here.
  }, []);

  const login = (newToken: string, newOwner: Owner) => {
    queryClient.clear();
    localStorage.setItem("tailor_token", newToken);
    setToken(newToken);
    setOwner(newOwner);
  };

  const logout = () => {
    queryClient.clear();
    localStorage.removeItem("tailor_token");
    setToken(null);
    setOwner(null);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ token, owner, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
