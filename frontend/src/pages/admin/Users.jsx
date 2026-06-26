/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useEffect, useState } from 'react'
import {
  CCard, CCardBody, CCardHeader, CCardFooter,
  CButton, CTable, CTableHead, CTableRow, CTableHeaderCell,
  CTableBody, CTableDataCell, CForm, CFormInput, CFormLabel,
  CFormSelect, CSpinner, CBadge, CAlert, CRow, CCol,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilSearch, cilArrowLeft, cilEnvelopeClosed, cilWarning } from '@coreui/icons'
import { useForm } from 'react-hook-form'
import { usersApi } from '../../api/usersApi'
import { authApi } from '../../api/authApi'
import { useDispatch } from 'react-redux'
import { showSnack } from '../../store/uiSlice'

const ROLES = ['admin', 'staff', 'client']
const ROLE_COLOR = { admin: 'danger', staff: 'warning', client: 'primary' }

export default function Users() {
  const dispatch = useDispatch()
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [view, setView] = useState('list')   // 'list' | 'invite'
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const res = await usersApi.getUsers({ search, role: roleFilter, page, page_size: 15 })
      setUsers(res.data.results || res.data)
      setMeta(res.data)
    } catch {
      dispatch(showSnack({ message: 'Failed to load users.', color: 'danger' }))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [search, roleFilter, page])

  const handleInvite = async (data) => {
    setSaving(true)
    try {
      await authApi.sendInvite(data)
      dispatch(showSnack({ message: `Invitation sent to ${data.email}`, color: 'success' }))
      reset()
      setView('list')
    } catch (err) {
      const msg = err.response?.data?.email?.[0] || err.response?.data?.detail || 'Failed to send invite.'
      dispatch(showSnack({ message: msg, color: 'danger' }))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (user) => {
    try {
      if (user.is_active) {
        await usersApi.deactivateUser(user.id)
        dispatch(showSnack({ message: 'User deactivated.', color: 'warning' }))
      } else {
        await usersApi.activateUser(user.id)
        dispatch(showSnack({ message: 'User activated.', color: 'success' }))
      }
      fetchUsers()
    } catch {
      dispatch(showSnack({ message: 'Action failed.', color: 'danger' }))
    }
  }

  // ── Invite form view ───────────────────────────────────────────────────────
  if (view === 'invite') {
    return (
      <div>
        <div className="d-flex align-items-center gap-3 mb-4">
          <CButton color="secondary" variant="ghost" onClick={() => setView('list')}>
            <CIcon icon={cilArrowLeft} className="me-1" /> Back
          </CButton>
          <div>
            <h4 className="fw-bold mb-0">Send Invitation</h4>
            <p className="text-muted mb-0 small">Invite a new user to the platform via email</p>
          </div>
        </div>

        <CForm onSubmit={handleSubmit(handleInvite)}>
          <CRow>
            <CCol lg={6}>
              <CCard className="mb-4">
                <CCardHeader><strong>Invitation Details</strong></CCardHeader>
                <CCardBody>
                  <div className="mb-4">
                    <CFormLabel>Email Address *</CFormLabel>
                    <CFormInput
                      type="email"
                      {...register('email', { required: 'Email is required' })}
                      invalid={!!errors.email}
                      placeholder="user@example.com"
                    />
                    {errors.email && <div className="invalid-feedback d-block">{errors.email.message}</div>}
                  </div>

                  <div className="mb-4">
                    <CFormLabel>Role *</CFormLabel>
                    <CFormSelect {...register('role', { required: true })}>
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                      ))}
                    </CFormSelect>
                    <div className="form-text">
                      Admin — full access &nbsp;|&nbsp; Staff — manage projects &nbsp;|&nbsp; Client — view & configure
                    </div>
                  </div>

                  <CAlert color="info" className="small mb-0">
                    <strong>How it works:</strong> The user will receive a secure link by email valid for 7 days. They set their own password on first login.
                  </CAlert>
                </CCardBody>
                <CCardFooter className="d-flex gap-2 justify-content-end">
                  <CButton color="secondary" variant="outline" onClick={() => setView('list')}>Cancel</CButton>
                  <CButton type="submit" color="primary" disabled={saving}>
                    {saving && <CSpinner size="sm" className="me-1" />}
                    <CIcon icon={cilEnvelopeClosed} className="me-2" />
                    Send Invitation
                  </CButton>
                </CCardFooter>
              </CCard>
            </CCol>

            <CCol lg={6}>
              <CCard>
                <CCardHeader><strong>Role Permissions</strong></CCardHeader>
                <CCardBody className="p-0">
                  <CTable small className="mb-0">
                    <CTableHead>
                      <CTableRow>
                        <CTableHeaderCell>Module</CTableHeaderCell>
                        <CTableHeaderCell>Admin</CTableHeaderCell>
                        <CTableHeaderCell>Staff</CTableHeaderCell>
                        <CTableHeaderCell>Client</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {[
                        ['House Plans', 'Full CRUD', 'View Only', 'Assigned'],
                        ['Pricing', 'Full CRUD', 'View Only', 'View Only'],
                        ['Enquiries', 'All', 'Assigned', 'Own Only'],
                        ['Users', 'Full CRUD', 'No Access', 'No Access'],
                        ['Exports', 'All', 'Assigned', 'No Access'],
                        ['Audit Logs', 'Read Only', 'No Access', 'No Access'],
                      ].map(([mod, ...perms]) => (
                        <CTableRow key={mod}>
                          <CTableDataCell className="small fw-semibold">{mod}</CTableDataCell>
                          {perms.map((p, i) => (
                            <CTableDataCell key={i} className="small text-muted">{p}</CTableDataCell>
                          ))}
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>
        </CForm>
      </div>
    )
  }

  // ── List view ──────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Users & Staff</h4>
          <p className="text-muted mb-0 small">Manage platform users and send invitations</p>
        </div>
        <CButton color="primary" onClick={() => { reset(); setView('invite') }}>
          <CIcon icon={cilEnvelopeClosed} className="me-2" />Invite User
        </CButton>
      </div>

      <CCard>
        <CCardHeader className="d-flex align-items-center gap-3">
          <strong>All Users</strong>
          <div className="d-flex gap-2 ms-auto">
            <CFormSelect
              style={{ width: 160 }}
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}
            >
              <option value="">All Roles</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
              ))}
            </CFormSelect>
            <div className="input-group" style={{ width: 260 }}>
              <span className="input-group-text"><CIcon icon={cilSearch} /></span>
              <input
                className="form-control"
                placeholder="Search users..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
          </div>
        </CCardHeader>
        <CCardBody className="p-0">
          {isLoading ? (
            <div className="d-flex justify-content-center py-5"><CSpinner color="primary" /></div>
          ) : (
            <CTable align="middle" hover responsive className="mb-0">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Name</CTableHeaderCell>
                  <CTableHeaderCell>Email</CTableHeaderCell>
                  <CTableHeaderCell>Role</CTableHeaderCell>
                  <CTableHeaderCell>Company</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Joined</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: 120 }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {users.length > 0 ? users.map((u) => (
                  <CTableRow key={u.id}>
                    <CTableDataCell className="fw-semibold">{u.full_name || '—'}</CTableDataCell>
                    <CTableDataCell>{u.email}</CTableDataCell>
                    <CTableDataCell>
                      <CBadge color={ROLE_COLOR[u.role] || 'secondary'}>{u.role}</CBadge>
                    </CTableDataCell>
                    <CTableDataCell className="text-muted">{u.company || '—'}</CTableDataCell>
                    <CTableDataCell>
                      <CBadge color={u.is_active ? 'success' : 'secondary'}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell className="text-muted small">
                      {u.date_joined ? new Date(u.date_joined).toLocaleDateString() : '—'}
                    </CTableDataCell>
                    <CTableDataCell>
                      <CButton
                        size="sm"
                        color={u.is_active ? 'warning' : 'success'}
                        variant="outline"
                        onClick={() => handleToggleActive(u)}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </CButton>
                    </CTableDataCell>
                  </CTableRow>
                )) : (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center text-muted py-5">
                      No users found.
                    </CTableDataCell>
                  </CTableRow>
                )}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
        {meta && meta.total_pages > 1 && (
          <CCardFooter className="d-flex justify-content-between align-items-center">
            <span className="text-muted small">{meta.count} total | Page {meta.current_page} of {meta.total_pages}</span>
            <div className="d-flex gap-2">
              <CButton size="sm" color="secondary" variant="outline" disabled={!meta.previous} onClick={() => setPage(p => p - 1)}>Prev</CButton>
              <CButton size="sm" color="secondary" variant="outline" disabled={!meta.next} onClick={() => setPage(p => p + 1)}>Next</CButton>
            </div>
          </CCardFooter>
        )}
      </CCard>
    </div>
  )
}
