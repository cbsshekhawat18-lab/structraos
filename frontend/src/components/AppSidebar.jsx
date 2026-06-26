/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { NavLink } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  CSidebar, CSidebarBrand, CSidebarHeader,
  CSidebarNav, CSidebarToggler,
  CNavTitle, CNavItem,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilSpeedometer, cilBuilding, cilMoney, cilList,
  cilPeople, cilDescription, cilCloudDownload,
  cilLocationPin, cilTask, cilColorPalette, cilCalculator,
  cilCheckCircle, cilBell,
} from '@coreui/icons'
import {
  selectSidebarVisible, selectSidebarUnfoldable,
  toggleSidebarUnfoldable, setSidebarVisible,
} from '../store/uiSlice'
import { selectRole } from '../store/authSlice'

const adminNav = [
  { kind: 'title', label: 'Main' },
  { to: '/admin/dashboard',     label: 'Dashboard',           icon: cilSpeedometer },
  { kind: 'title', label: 'Construction' },
  { to: '/admin/plans',         label: 'House Plans',         icon: cilBuilding },
  { to: '/admin/materials',     label: 'Material Collections', icon: cilColorPalette },
  { to: '/admin/line-items',    label: 'Price Breakdown',     icon: cilCalculator },
  { to: '/admin/pricing',       label: 'Pricing Grid',        icon: cilMoney },
  { to: '/admin/zip-codes',     label: 'ZIP Codes',           icon: cilLocationPin },
  { to: '/admin/upgrades',      label: 'Upgrades',            icon: cilTask },
  { kind: 'title', label: 'Clients' },
  { to: '/admin/projects',      label: 'Projects',            icon: cilTask },
  { to: '/admin/submissions',   label: 'Submissions',         icon: cilCheckCircle },
  { to: '/admin/enquiries',     label: 'Enquiries',           icon: cilList },
  { to: '/admin/notifications', label: 'Notifications',       icon: cilBell },
  { kind: 'title', label: 'System' },
  { to: '/admin/users',         label: 'Users & Staff',       icon: cilPeople },
  { to: '/admin/audit',         label: 'Audit Logs',          icon: cilDescription },
  { to: '/admin/exports',       label: 'Exports',             icon: cilCloudDownload },
]

const staffNav = [
  { kind: 'title', label: 'Main' },
  { to: '/staff/dashboard',  label: 'Dashboard',  icon: cilSpeedometer },
  { kind: 'title', label: 'Work' },
  { to: '/staff/enquiries',  label: 'Enquiries',  icon: cilList },
]

const clientNav = [
  { kind: 'title', label: 'My Account' },
  { to: '/client/dashboard', label: 'My Dashboard', icon: cilSpeedometer },
]

export default function AppSidebar() {
  const dispatch    = useDispatch()
  const visible     = useSelector(selectSidebarVisible)
  const unfoldable  = useSelector(selectSidebarUnfoldable)
  const role        = useSelector(selectRole)

  const navItems = role === 'admin' ? adminNav : role === 'staff' ? staffNav : clientNav

  return (
    <CSidebar
      className="border-end"
      colorScheme="dark"
      position="fixed"
      unfoldable={unfoldable}
      visible={visible}
      onVisibleChange={(v) => dispatch(setSidebarVisible(v))}
    >
      {/* ── Brand ───────────────────────────────────────────────── */}
      <CSidebarHeader className="sidebar-brand">
        <CSidebarBrand>
          <div className="d-flex align-items-center justify-content-center py-2" style={{ width: '100%' }}>
            {/* Full wordmark (visible when sidebar is expanded) */}
            <div
              className="sidebar-logo-full"
              aria-label="StructraOS"
              style={{ display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap' }}
            >
              <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: -0.5, color: '#fff' }}>Structra</span>
              <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: -0.5, color: '#9EB5A8' }}>OS</span>
            </div>
            {/* Compact mark (visible when sidebar is collapsed/unfoldable) */}
            <div className="sidebar-logo-mark" style={{
              width: 36, height: 36, borderRadius: 9,
              background: '#9EB5A8',
              display: 'none', alignItems: 'center', justifyContent: 'center',
              fontWeight: 900, fontSize: 18, color: '#28303D',
              flexShrink: 0, letterSpacing: -1,
            }}>
              S
            </div>
          </div>
        </CSidebarBrand>
      </CSidebarHeader>

      {/* ── Nav ─────────────────────────────────────────────────── */}
      <CSidebarNav>
        {navItems.map((item, i) => {
          if (item.kind === 'title') {
            return <CNavTitle key={i}>{item.label}</CNavTitle>
          }
          return (
            <CNavItem key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <CIcon customClassName="nav-icon" icon={item.icon} />
                {item.label}
              </NavLink>
            </CNavItem>
          )
        })}
      </CSidebarNav>

      {/* ── Toggler ─────────────────────────────────────────────── */}
      <CSidebarHeader className="border-top" style={{ borderColor: 'rgba(158,181,168,0.15) !important' }}>
        <CSidebarToggler onClick={() => dispatch(toggleSidebarUnfoldable())} />
      </CSidebarHeader>
    </CSidebar>
  )
}
