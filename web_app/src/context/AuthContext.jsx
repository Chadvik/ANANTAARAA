import React, { createContext, useContext, useState, useEffect } from "react";
import {
  saveSession,
  loadSession,
  clearSession,
} from "../utils/sessionStorage";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Try to load user from session storage
    const storedUser = loadSession();

    if (storedUser) {
      setUser(storedUser);
    } else {
      // 2. If no user found, default to Guest (as per request)
      // or leave null to trigger login screen.
      // Here we leave null, and let App.jsx decide logic,
      // but typically a guest start happens in AuthScreen via button.
      setUser(null);
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    // Save to localStorage
    saveSession(userData);
    // Update State
    setUser(userData);
  };

  const logout = () => {
    // Clear Storage
    clearSession();
    // Clear State
    setUser(null);
    // Redirect to Login page (which serves as request-otp page)
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
