/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { CContainer, CToast, CToastBody, CToastClose } from '@coreui/react'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import AppSidebar from './AppSidebar'
import AppHeader from './AppHeader'
import { selectSnackbar, selectSidebarVisible, selectSidebarUnfoldable, hideSnack } from '../store/uiSlice'

// NProgress config — no spinner, faster minimum
NProgress.configure({ showSpinner: false, minimum: 0.2, speed: 280, trickleSpeed: 120 })

const SIDEBAR_WIDTH  = 256
const SIDEBAR_NARROW = 56

export default function AppLayout() {
  const dispatch       = useDispatch()
  const location       = useLocation()
  const snackbar       = useSelector(selectSnackbar)
  const sidebarVisible = useSelector(selectSidebarVisible)
  const unfoldable     = useSelector(selectSidebarUnfoldable)
  const pageRef        = useRef(null)

  const marginLeft = unfoldable ? SIDEBAR_NARROW : sidebarVisible ? SIDEBAR_WIDTH : 0

  // ── Page transition on every route change ──────────────────────────────────
  useEffect(() => {
    NProgress.start()

    // Short delay simulates async load feel; done() on next tick
    const t = setTimeout(() => NProgress.done(), 320)

    // Trigger CSS fade-in on the page container
    if (pageRef.current) {
      pageRef.current.classList.remove('sbg-page-enter')
      // Force reflow so removing then re-adding the class restarts animation
      void pageRef.current.offsetWidth
      pageRef.current.classList.add('sbg-page-enter')
    }

    return () => {
      clearTimeout(t)
      NProgress.done()
    }
  }, [location.pathname])

  return (
    <div>
      <AppSidebar />

      <div
        className="wrapper d-flex flex-column min-vh-100"
        style={{ marginInlineStart: marginLeft, transition: 'margin-inline-start 0.3s' }}
      >
        <AppHeader />

        <div className="body flex-grow-1" ref={pageRef}>
          <CContainer lg className="px-4 py-3">
            <Outlet />
          </CContainer>
        </div>

        <footer
          className="footer d-flex align-items-center border-top px-4"
          style={{ minHeight: 48 }}
        >
          <span className="text-muted small">
            &copy; {new Date().getFullYear()} StructraOS
          </span>
          <span className="ms-auto text-muted small">
            Construction Management Platform v1.0
          </span>
        </footer>
      </div>

      {/* ── Global snackbar toast ────────────────────────────────────────── */}
      {snackbar.show && (
        <div style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 9999 }}>
          <CToast
            autohide
            delay={snackbar.duration || 3000}
            visible
            color={snackbar.color || 'success'}
            onClose={() => dispatch(hideSnack())}
          >
            <div className="d-flex align-items-center">
              <CToastBody className="text-white flex-grow-1">{snackbar.message}</CToastBody>
              <CToastClose className="me-2 m-auto" white />
            </div>
          </CToast>
        </div>
      )}
    </div>
  )
}
