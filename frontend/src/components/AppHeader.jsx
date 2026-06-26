/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  CHeader, CHeaderToggler,
  CDropdown, CDropdownToggle, CDropdownMenu, CDropdownItem, CDropdownDivider,
  CBreadcrumb, CBreadcrumbItem,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilMenu, cilBell, cilAccountLogout } from '@coreui/icons'
import { toggleSidebar } from '../store/uiSlice'
import { logout, selectUser, selectRole } from '../store/authSlice'

const buildBreadcrumbs = (pathname) => {
  const segments = pathname.split('/').filter(Boolean)
  const items = [{ label: 'Home', to: '/', active: false }]
  let path = ''
  segments.forEach((seg, i) => {
    path += `/${seg}`
    items.push({
      label: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' '),
      to: path,
      active: i === segments.length - 1,
    })
  })
  return items
}

const ROLE_META = {
  admin:  { color: '#28303D', bg: 'rgba(40,48,61,0.08)', label: 'Admin' },
  staff:  { color: '#6E7A73', bg: 'rgba(158,181,168,0.15)', label: 'Staff' },
  client: { color: '#9EB5A8', bg: 'rgba(158,181,168,0.2)',  label: 'Client' },
}

export default function AppHeader() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const location  = useLocation()
  const user      = useSelector(selectUser)
  const role      = useSelector(selectRole)

  const breadcrumbs = buildBreadcrumbs(location.pathname)
  const roleMeta    = ROLE_META[role] || ROLE_META.admin

  const initials = user
    ? (`${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`).toUpperCase() || user.email?.[0]?.toUpperCase() || 'A'
    : 'A'

  const handleLogout = async () => { await dispatch(logout()); navigate('/login') }

  // Notifications are an admin-only page; the bell is only actionable for admins.
  const notificationsRoute = role === 'admin' ? '/admin/notifications' : null

  return (
    <CHeader position="sticky" className="mb-4 p-0 header">
      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div className="d-flex align-items-center justify-content-between px-4 w-100" style={{ minHeight: 56 }}>
        {/* ── LEFT: toggler + breadcrumb ─────────────────────── */}
        <div className="d-flex align-items-center" style={{ minWidth: 0, flex: '1 1 auto' }}>
          <CHeaderToggler onClick={() => dispatch(toggleSidebar())} style={{ marginInlineStart: '-14px', color: 'var(--sbg-charcoal)' }}>
            <CIcon icon={cilMenu} size="lg" />
          </CHeaderToggler>

          <CBreadcrumb className="my-0 ms-3 d-none d-md-flex" style={{ minWidth: 0 }}>
            {breadcrumbs.map((bc, i) => (
              <CBreadcrumbItem
                key={i}
                active={bc.active}
                href={!bc.active ? bc.to : undefined}
                onClick={!bc.active ? (e) => { e.preventDefault(); navigate(bc.to) } : undefined}
                style={{ fontSize: '0.825rem' }}
              >
                {bc.label}
              </CBreadcrumbItem>
            ))}
          </CBreadcrumb>
        </div>

        {/* ── RIGHT: bell + user menu ────────────────────────── */}
        <div className="d-flex align-items-center gap-1" style={{ flexShrink: 0 }}>
          {/* Notification bell */}
          <div
            role={notificationsRoute ? 'button' : undefined}
            aria-label={notificationsRoute ? 'Notifications' : undefined}
            onClick={notificationsRoute ? () => navigate(notificationsRoute) : undefined}
            style={{ position: 'relative', padding: '6px 10px', cursor: notificationsRoute ? 'pointer' : 'default', color: 'var(--sbg-charcoal-mid)' }}
          >
            <CIcon icon={cilBell} />
            <span style={{
              position: 'absolute', top: 4, right: 6,
              width: 7, height: 7, borderRadius: '50%',
              background: 'var(--sbg-sage)', border: '2px solid #fff',
            }} />
          </div>

          <div style={{ width: 1, height: 22, background: 'var(--sbg-border)', margin: '0 6px' }} />

          {/* User menu */}
          <CDropdown variant="nav-item">
            <CDropdownToggle className="py-0 pe-0 d-flex align-items-center gap-2" caret={false} style={{ border: 'none', background: 'none' }}>
              {/* Avatar */}
              <div style={{
                width: 34, height: 34, borderRadius: 9,
                background: 'var(--sbg-charcoal)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 13, color: '#fff', flexShrink: 0,
              }}>
                {initials}
              </div>
              <div className="d-none d-md-block text-start" style={{ lineHeight: 1.3 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--sbg-charcoal)' }}>
                  {user?.first_name ? `${user.first_name} ${user.last_name}` : user?.email?.split('@')[0]}
                </div>
                <div style={{
                  display: 'inline-block', fontSize: 10, fontWeight: 700,
                  color: roleMeta.color, background: roleMeta.bg,
                  padding: '1px 7px', borderRadius: 99, letterSpacing: 0.5,
                  textTransform: 'uppercase',
                }}>
                  {roleMeta.label}
                </div>
              </div>
            </CDropdownToggle>

            <CDropdownMenu className="pt-0 shadow-sm border" placement="bottom-end" style={{ minWidth: 220, borderRadius: 10, overflow: 'hidden', borderColor: 'var(--sbg-border)' }}>
              {/* Profile header */}
              <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--sbg-border)', background: 'var(--sbg-sage-xlight)' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--sbg-charcoal)' }}>
                  {user?.first_name ? `${user.first_name} ${user.last_name}` : 'User'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--sbg-muted)', marginTop: 1 }}>{user?.email}</div>
                <div style={{
                  display: 'inline-block', marginTop: 6, fontSize: 10, fontWeight: 700,
                  color: roleMeta.color, background: roleMeta.bg,
                  padding: '2px 8px', borderRadius: 99, letterSpacing: 0.6,
                  textTransform: 'uppercase',
                }}>
                  {roleMeta.label}
                </div>
              </div>
              <CDropdownDivider style={{ borderColor: 'var(--sbg-border)' }} />
              <CDropdownItem onClick={handleLogout} style={{ fontSize: 14, padding: '10px 16px', color: '#dc2626' }}>
                <CIcon className="me-2" icon={cilAccountLogout} /> Logout
              </CDropdownItem>
            </CDropdownMenu>
          </CDropdown>
        </div>
      </div>
    </CHeader>
  )
}
