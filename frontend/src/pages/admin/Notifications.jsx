/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useMemo, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CCard, CCardBody, CCardHeader, CButton, CFormInput, CFormSelect,
  CFormTextarea, CFormLabel, CForm, CRow, CCol, CBadge,
  CInputGroup, CInputGroupText, CModal, CModalHeader, CModalTitle,
  CModalBody, CModalFooter, CSpinner, CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilSearch, cilBell, cilCheckCircle, cilWarning, cilDollar,
  cilEnvelopeClosed, cilTrash, cilPlus, cilCheck, cilArrowRight,
} from '@coreui/icons'
import { useForm } from 'react-hook-form'
import { notificationsApi } from '../../api/notificationsApi'

const TYPES = {
  price:   { label: 'Price Updated', icon: cilDollar,        color: '#5aab74', bg: '#f0faf3' },
  success: { label: 'Success',       icon: cilCheckCircle,   color: '#9EB5A8', bg: '#eef4f1' },
  action:  { label: 'Action Required', icon: cilWarning,     color: '#e9a83a', bg: '#fef9ee' },
  info:    { label: 'Info',          icon: cilEnvelopeClosed, color: '#6E7A73', bg: '#f4f7f5' },
}

const fmtTime = (ts) => {
  const d = new Date(ts)
  const now = new Date()
  const diffMs = now - d
  const mins = Math.floor(diffMs / 60000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Map API notification → UI shape
const toUI = (n) => ({
  id: n.id, type: n.type, title: n.title, body: n.body,
  audience: n.recipient_name || 'All clients',
  submissionId: n.enquiry,
  timestamp: n.created_at,
  read: n.is_read,
})

export default function Notifications() {
  const navigate = useNavigate()
  const [items, setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')

  const reload = useCallback(() => {
    notificationsApi.list({ page_size: 100, ordering: '-created_at' })
      .then((res) => setItems((res.data.results || res.data).map(toUI)))
      .catch((e) => setError(e.response?.data?.detail || 'Failed to load notifications.'))
      .finally(() => setLoading(false))
  }, [])
  useEffect(() => { reload() }, [reload])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [composeOpen, setComposeOpen] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { type: 'info', audience: 'All clients' },
  })

  const filtered = useMemo(() => items.filter((n) =>
    (filter === 'all' || (filter === 'unread' && !n.read) || n.type === filter) &&
    (!search || n.title.toLowerCase().includes(search.toLowerCase())
      || n.body.toLowerCase().includes(search.toLowerCase())
      || n.audience.toLowerCase().includes(search.toLowerCase()))
  ).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)), [items, search, filter])

  const counts = {
    all:     items.length,
    unread:  items.filter((i) => !i.read).length,
    price:   items.filter((i) => i.type === 'price').length,
    action:  items.filter((i) => i.type === 'action').length,
    success: items.filter((i) => i.type === 'success').length,
  }

  const markRead    = async (id) => { try { await notificationsApi.markRead(id);    reload() } catch (e) { alert('Failed.') } }
  const markUnread  = async (id) => { try { await notificationsApi.markUnread(id);  reload() } catch (e) { alert('Failed.') } }
  const remove      = async (id) => { try { await notificationsApi.remove(id);      reload() } catch (e) { alert('Failed.') } }
  const markAllRead = async ()   => { try { await notificationsApi.markAllRead();   reload() } catch (e) { alert('Failed.') } }

  const sendNotification = async (form) => {
    try {
      // Backend wants `recipient` (UUID) but the form gives a free-text "audience" — for demo, broadcast (null recipient) and log audience in title context
      await notificationsApi.create({
        type: form.type, title: form.title, body: form.body,
        recipient: null,  // broadcast
      })
      setComposeOpen(false)
      reset({ type: 'info', audience: 'All clients', title: '', body: '' })
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to send.') }
  }

  if (loading) return <div className="d-flex justify-content-center py-5"><CSpinner color="primary" /></div>

  return (
    <>
      {error && <CAlert color="danger" className="mb-3">{error}</CAlert>}
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="d-flex align-items-start justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <div style={{ width:3, height:24, borderRadius:99, background:'var(--sbg-sage)' }} />
            <h4 style={{ margin:0, fontWeight:800, fontSize:'1.3rem', color:'var(--sbg-charcoal)', letterSpacing:-0.3 }}>
              Notifications Center
            </h4>
          </div>
          <p style={{ margin:0, fontSize:'0.8125rem', color:'var(--sbg-muted)', paddingLeft:13 }}>
            Send and review notifications delivered to clients across their dashboards.
          </p>
        </div>
        <div className="d-flex gap-2">
          <CButton color="secondary" variant="outline" onClick={markAllRead}>
            <CIcon icon={cilCheck} className="me-1" /> Mark all read
          </CButton>
          <CButton color="primary" onClick={() => setComposeOpen(true)}>
            <CIcon icon={cilPlus} className="me-1" /> Compose
          </CButton>
        </div>
      </div>

      {/* ── Filter chips ────────────────────────────────────────────── */}
      <div className="status-filter-row mb-3">
        {[
          { key: 'all',     label: 'All',           color: 'var(--sbg-charcoal)' },
          { key: 'unread',  label: 'Unread',        color: '#c95c4a' },
          { key: 'price',   label: 'Price Updates', color: TYPES.price.color },
          { key: 'success', label: 'Success',       color: TYPES.success.color },
          { key: 'action',  label: 'Action',        color: TYPES.action.color },
        ].map((f) => (
          <button
            key={f.key}
            className={`status-filter${filter === f.key ? ' status-filter--active' : ''}`}
            style={filter === f.key ? { '--filter-color': f.color } : {}}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
            <span className="status-filter__count">{counts[f.key] ?? 0}</span>
          </button>
        ))}
        <CInputGroup style={{ width: 240, marginLeft: 'auto' }}>
          <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
          <CFormInput placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </CInputGroup>
      </div>

      {/* ── Feed ────────────────────────────────────────────────────── */}
      <CCard>
        <CCardBody className="p-0">
          {filtered.length === 0 ? (
            <div className="text-center py-5">
              <CIcon icon={cilBell} style={{ width: 30, height: 30, opacity: 0.2 }} />
              <p className="text-muted small mt-3 mb-0">No notifications.</p>
            </div>
          ) : (
            <ul className="notif-feed">
              {filtered.map((n) => {
                const t = TYPES[n.type] || TYPES.info
                return (
                  <li key={n.id} className={`notif-item${!n.read ? ' notif-item--unread' : ''}`}>
                    <div className="notif-item__icon" style={{ background: t.bg, color: t.color }}>
                      <CIcon icon={t.icon} style={{ width: 16, height: 16 }} />
                    </div>
                    <div className="notif-item__body">
                      <div className="d-flex align-items-center gap-2">
                        <strong className="notif-item__title">{n.title}</strong>
                        {!n.read && <span className="notif-dot" />}
                        <CBadge color="light" textColor="dark" style={{ fontWeight: 500, marginLeft: 'auto' }}>
                          {t.label}
                        </CBadge>
                      </div>
                      <div className="notif-item__text">{n.body}</div>
                      <div className="notif-item__meta">
                        <span>{n.audience}</span>
                        <span>·</span>
                        <span>{fmtTime(n.timestamp)}</span>
                      </div>
                    </div>
                    <div className="notif-item__actions">
                      {n.submissionId && (
                        <CButton size="sm" variant="ghost" color="primary"
                          title={`Open submission ${n.submissionId}`}
                          onClick={() => navigate(`/admin/submissions?id=${n.submissionId}`)}>
                          <CIcon icon={cilArrowRight} style={{ width: 13 }} />
                        </CButton>
                      )}
                      {n.read ? (
                        <CButton size="sm" variant="ghost" color="secondary" onClick={() => markUnread(n.id)} title="Mark unread">
                          <CIcon icon={cilEnvelopeClosed} style={{ width: 13 }} />
                        </CButton>
                      ) : (
                        <CButton size="sm" variant="ghost" color="primary" onClick={() => markRead(n.id)} title="Mark read">
                          <CIcon icon={cilCheck} style={{ width: 13 }} />
                        </CButton>
                      )}
                      <CButton size="sm" variant="ghost" color="danger" onClick={() => remove(n.id)} title="Delete">
                        <CIcon icon={cilTrash} style={{ width: 13 }} />
                      </CButton>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CCardBody>
      </CCard>

      {/* ── Compose modal ───────────────────────────────────────────── */}
      <CModal visible={composeOpen} onClose={() => setComposeOpen(false)} alignment="center">
        <CModalHeader><CModalTitle>Compose Notification</CModalTitle></CModalHeader>
        <CForm onSubmit={handleSubmit(sendNotification)}>
          <CModalBody>
            <CRow className="mb-3">
              <CCol md={6}>
                <CFormLabel>Type</CFormLabel>
                <CFormSelect {...register('type')}>
                  <option value="info">Info</option>
                  <option value="price">Price Update</option>
                  <option value="success">Success</option>
                  <option value="action">Action Required</option>
                </CFormSelect>
              </CCol>
              <CCol md={6}>
                <CFormLabel>Audience</CFormLabel>
                <CFormInput {...register('audience', { required: true })} placeholder="All clients" />
              </CCol>
            </CRow>
            <div className="mb-3">
              <CFormLabel>Title *</CFormLabel>
              <CFormInput {...register('title', { required: true })} invalid={!!errors.title}
                placeholder="e.g., Price Updated" />
            </div>
            <div className="mb-3">
              <CFormLabel>Message *</CFormLabel>
              <CFormTextarea rows={3} {...register('body', { required: true })} invalid={!!errors.body}
                placeholder="Notification body..." />
            </div>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" variant="outline" onClick={() => setComposeOpen(false)}>Cancel</CButton>
            <CButton color="primary" type="submit">Send</CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}
