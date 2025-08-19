import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { auth } = useAuth();
  
  // Check if user is authenticated
  if (!auth.token) return <Navigate to="/login" replace />;
  
  // Check if user has required role
  if (allowedRoles && !allowedRoles.includes(auth.role)) return <Navigate to="/" replace />;
  
  return children;
}
