import React, { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    token: localStorage.getItem("token") || null,
    role: localStorage.getItem("role") || null,
    user: localStorage.getItem("user") || null,
  });

  // Add computed properties for easier access
  const isAuthed = !!auth.token;
  const username = auth.user;
  const role = auth.role;

  // ✅ Login
  const login = async (username, password) => {
    const res = await api.post("/auth/login", { username, password });

    const { token, role } = res.data;
    const decoded = jwtDecode(token);

    const userData = {
      username: decoded.sub,
      role: (role || decoded.role || '').toUpperCase(),
    };

    setAuth({
      token,
      role: userData.role,
      user: userData.username,
    });

    localStorage.setItem("token", token);
    localStorage.setItem("role", userData.role);
    localStorage.setItem("user", userData.username);
  };

  // ✅ Register
  const register = async (username, password, role) => {
    try {
      await api.post("/auth/register", { 
        username: username.trim(), 
        password: password.trim(), 
        role: role.toUpperCase() 
      });
    } catch (error) {
      // Handle validation errors
      if (error.response && error.response.status === 400) {
        const errorMessage = error.response.data || "Registration failed";
        throw new Error(errorMessage);
      }
      throw error;
    }
  };

  // ✅ Logout
  const logout = () => {
    setAuth({ token: null, role: null, user: null });
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ 
      auth, 
      login, 
      register, 
      logout,
      isAuthed,
      username,
      role
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
