/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import AppRoutes from './routes'
import { initializeAuth } from './store/authSlice'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    // Try to restore auth state from localStorage on app start
    dispatch(initializeAuth())
  }, [dispatch])

  return <AppRoutes />
}

export default App
