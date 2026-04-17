import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Wraps a route with JWT + optional role check.
 * Usage:
 *   <ProtectedRoute>                        → any authenticated user
 *   <ProtectedRoute role="senior">          → only seniors
 *   <ProtectedRoute role={['doctor','caregiver']}> → multiple roles
 */
export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, role: userRole } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role) {
    const allowed = Array.isArray(role) ? role : [role];
    if (!allowed.includes(userRole)) {
      // Redirect to their own dashboard instead of a blank 403
      const fallback = { senior: '/dashboard', caregiver: '/caregiver', doctor: '/doctor' };
      return <Navigate to={fallback[userRole] || '/login'} replace />;
    }
  }

  return children;
}
