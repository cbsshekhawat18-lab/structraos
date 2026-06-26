/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectIsAuthenticated, selectRole } from '../store/authSlice'
import { CSpinner } from '@coreui/react'

const ROLE_HOME = {
  admin: '/admin/dashboard',
  staff: '/staff/dashboard',
  client: '/client/dashboard',
}

const ProtectedRoute = ({ children, allowedRoles }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isInitialized   = useSelector((s) => s.auth.isInitialized)
  const role = useSelector(selectRole)
  const location = useLocation()

  // Wait for initializeAuth to hydrate from localStorage before deciding —
  // otherwise a refresh on a deep link bounces through /login back to role home.
  if (!isInitialized) {
    return (
      <div className="d-flex min-vh-100 align-items-center justify-content-center">
        <CSpinner color="primary" style={{ width: '2.5rem', height: '2.5rem' }} />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Redirect to the user's home page
    const home = ROLE_HOME[role] || '/login'
    return <Navigate to={home} replace />
  }

  return children
}

export default ProtectedRoute
