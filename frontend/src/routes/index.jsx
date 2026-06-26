/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { CSpinner } from '@coreui/react'
import ProtectedRoute from '../components/ProtectedRoute'
import AppLayout from '../components/AppLayout'
import { selectIsAuthenticated, selectRole } from '../store/authSlice'

// Lazy load pages
const Login = lazy(() => import('../pages/Login'))

// Admin pages
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'))
const AdminPlans = lazy(() => import('../pages/admin/Plans'))
const AdminPricingGrid = lazy(() => import('../pages/admin/PricingGrid'))
const AdminEnquiries = lazy(() => import('../pages/admin/Enquiries'))
const AdminUsers = lazy(() => import('../pages/admin/Users'))
const AdminAuditLogs = lazy(() => import('../pages/admin/AuditLogs'))
const AdminExports = lazy(() => import('../pages/admin/Exports'))
const AdminZipCodes = lazy(() => import('../pages/admin/ZipCodes'))
const AdminProjects = lazy(() => import('../pages/admin/Projects'))
const AdminMaterials = lazy(() => import('../pages/admin/MaterialCollections'))
const AdminLineItems = lazy(() => import('../pages/admin/PlanLineItems'))
const AdminSubmissions = lazy(() => import('../pages/admin/Submissions'))
const AdminNotifications = lazy(() => import('../pages/admin/Notifications'))
const AdminUpgrades = lazy(() => import('../pages/admin/Upgrades'))

// Staff pages
const StaffDashboard = lazy(() => import('../pages/staff/Dashboard'))
const StaffEnquiries = lazy(() => import('../pages/staff/Enquiries'))

// Client pages
const ClientDashboard = lazy(() => import('../pages/client/Dashboard'))

const LoadingFallback = () => (
  <div className="d-flex min-vh-100 align-items-center justify-content-center">
    <CSpinner color="primary" style={{ width: '3rem', height: '3rem' }} />
  </div>
)

const RoleRedirect = () => {
  const role = useSelector(selectRole)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isInitialized   = useSelector((s) => s.auth.isInitialized)

  if (!isInitialized) return <LoadingFallback />
  if (!isAuthenticated) return <Navigate to="/login" replace />

  const redirects = {
    admin: '/admin/dashboard',
    staff: '/staff/dashboard',
    client: '/client/dashboard',
  }

  return <Navigate to={redirects[role] || '/login'} replace />
}

const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Root redirect */}
        <Route path="/" element={<RoleRedirect />} />

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="plans" element={<AdminPlans />} />
          <Route path="pricing" element={<AdminPricingGrid />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="audit" element={<AdminAuditLogs />} />
          <Route path="exports" element={<AdminExports />} />
          <Route path="zip-codes" element={<AdminZipCodes />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="materials" element={<AdminMaterials />} />
          <Route path="line-items" element={<AdminLineItems />} />
          <Route path="submissions" element={<AdminSubmissions />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="upgrades" element={<AdminUpgrades />} />
        </Route>

        {/* Staff routes */}
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff']}>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/staff/dashboard" replace />} />
          <Route path="dashboard" element={<StaffDashboard />} />
          <Route path="enquiries" element={<StaffEnquiries />} />
        </Route>

        {/* Client routes */}
        <Route
          path="/client"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/client/dashboard" replace />} />
          <Route path="dashboard" element={<ClientDashboard />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
