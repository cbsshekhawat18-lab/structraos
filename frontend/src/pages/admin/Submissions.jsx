/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CCard, CCardBody, CCardHeader, CCardFooter, CButton, CTable, CTableHead,
  CTableRow, CTableHeaderCell, CTableBody, CTableDataCell, CFormInput,
  CFormSelect, CRow, CCol, CBadge, CInputGroup, CInputGroupText,
  CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilSearch, cilCloudDownload, cilCheckCircle, cilClock, cilWarning,
  cilUser, cilHome, cilColorPalette, cilArrowRight, cilCalculator, cilTask,
} from '@coreui/icons'
import {
  SUBMISSIONS, UPGRADES as DEMO_UPGRADES,
  findClient, findPlan, projectForPlan, fmt$,
} from '../../data/demo'

// ── Seed (mirrors customer "Submitted Successfully" + dashboard data) ────────
// Hydrate submissions with denormalized fields the page reads (joined from shared store)
const SEED = SUBMISSIONS.map((s) => {
  const client  = findClient(s.clientId)
  const plan    = findPlan(s.planId)
  const project = projectForPlan(s.planId)
  return {
    id: s.id,
    planId: s.planId,
    clientId: s.clientId,
    plan: plan?.name || '—',
    project: project?.name || '—',
    address: project?.address || '—',
    client: client ? `${client.firstName} ${client.lastName}` : '—',
    email: client?.email || '',
    submitted_at: s.submittedAt,
    estimated_cost: s.estimatedCost,
    add_ons: s.addOns,
    total: s.total,
    status: s.status,
    signature: s.signature,
    selections: s.selections,
    chosenUpgradeIds: s.chosenUpgradeIds,
  }
})

const STATUS = {
  submitted:       { label: 'Submitted',       color: '#9EB5A8', bg: '#eef4f1', icon: cilCheckCircle },
  under_review:    { label: 'Under Review',    color: '#e9a83a', bg: '#fef9ee', icon: cilClock },
  approved:        { label: 'Approved',        color: '#5aab74', bg: '#f0faf3', icon: cilCheckCircle },
  action_required: { label: 'Action Required', color: '#c95c4a', bg: '#fdeeea', icon: cilWarning },
}

const StatusChip = ({ status }) => {
  const s = STATUS[status] || STATUS.submitted
  return (
    <span className="status-chip" style={{ background: s.bg, color: s.color, borderColor: s.color + '40' }}>
      <CIcon icon={s.icon} style={{ width: 11, height: 11 }} />
      {s.label}
    </span>
  )
}

const fmtCurrency = (n) => '$' + n.toLocaleString('en-US')
const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function Submissions() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const planFilterFromUrl   = searchParams.get('plan')   || ''
  const clientFilterFromUrl = searchParams.get('client') || ''
  const idFilterFromUrl     = searchParams.get('id')     || ''

  const [items, setItems]   = useState(SEED)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [view, setView]     = useState(null)

  // Open the requested submission directly when ?id= is in URL
  useEffect(() => {
    if (idFilterFromUrl) {
      const found = items.find((s) => s.id === idFilterFromUrl)
      if (found) setView(found)
    }
  }, [idFilterFromUrl, items])

  const clearUrlFilters = () => setSearchParams({}, { replace: true })

  const filtered = useMemo(() => items.filter((s) =>
    (filter === 'all' || s.status === filter) &&
    (!planFilterFromUrl   || s.planId   === planFilterFromUrl) &&
    (!clientFilterFromUrl || s.clientId === clientFilterFromUrl) &&
    (!search || s.client.toLowerCase().includes(search.toLowerCase())
      || s.plan.toLowerCase().includes(search.toLowerCase())
      || s.id.toLowerCase().includes(search.toLowerCase()))
  ), [items, search, filter, planFilterFromUrl, clientFilterFromUrl])

  const counts = {
    all: items.length,
    submitted: items.filter((i) => i.status === 'submitted').length,
    under_review: items.filter((i) => i.status === 'under_review').length,
    approved: items.filter((i) => i.status === 'approved').length,
    action_required: items.filter((i) => i.status === 'action_required').length,
  }

  const updateStatus = (id, status) => {
    setItems((it) => it.map((s) => s.id === id ? { ...s, status } : s))
    setView((v) => v ? { ...v, status } : v)
  }

  return (
    <>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="d-flex align-items-start justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <div style={{ width:3, height:24, borderRadius:99, background:'var(--sbg-sage)' }} />
            <h4 style={{ margin:0, fontWeight:800, fontSize:'1.3rem', color:'var(--sbg-charcoal)', letterSpacing:-0.3 }}>
              Plan Submissions
            </h4>
          </div>
          <p style={{ margin:0, fontSize:'0.8125rem', color:'var(--sbg-muted)', paddingLeft:13 }}>
            Review finalized plans submitted by clients — selections, totals, and digital signatures.
          </p>
        </div>
      </div>

      {/* ── Status filter chips ─────────────────────────────────────── */}
      <div className="status-filter-row mb-3">
        {[
          { key: 'all',             label: 'All',             color: 'var(--sbg-charcoal)' },
          { key: 'submitted',       label: 'Submitted',       color: STATUS.submitted.color },
          { key: 'under_review',    label: 'Under Review',    color: STATUS.under_review.color },
          { key: 'approved',        label: 'Approved',        color: STATUS.approved.color },
          { key: 'action_required', label: 'Action Required', color: STATUS.action_required.color },
        ].map((f) => (
          <button
            key={f.key}
            className={`status-filter${filter === f.key ? ' status-filter--active' : ''}`}
            style={filter === f.key ? { '--filter-color': f.color } : {}}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
            <span className="status-filter__count">{counts[f.key]}</span>
          </button>
        ))}
        <CInputGroup style={{ width: 240, marginLeft: 'auto' }}>
          <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
          <CFormInput placeholder="Search submissions..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </CInputGroup>
      </div>

      {/* ── Active URL filter pill (Plan / Client deep-link) ───────── */}
      {(planFilterFromUrl || clientFilterFromUrl) && (() => {
        const plan   = planFilterFromUrl   ? findPlan(planFilterFromUrl)     : null
        const client = clientFilterFromUrl ? findClient(clientFilterFromUrl) : null
        return (
          <div className="link-context mb-3" style={{ background: 'var(--sbg-sage-xlight)', borderColor: 'var(--sbg-sage-light)' }}>
            <div className="link-context__crumbs">
              <span className="text-muted small">Filtered by:</span>
              {plan && (
                <span className="link-context__crumb">
                  <CIcon icon={cilHome} style={{ width: 11, marginRight: 4 }} />
                  Plan: <strong style={{ marginLeft: 4 }}>{plan.name}</strong>
                </span>
              )}
              {client && (
                <span className="link-context__crumb">
                  <CIcon icon={cilUser} style={{ width: 11, marginRight: 4 }} />
                  Client: <strong style={{ marginLeft: 4 }}>{client.firstName} {client.lastName}</strong>
                </span>
              )}
            </div>
            <CButton size="sm" color="secondary" variant="ghost" onClick={clearUrlFilters}>Clear</CButton>
          </div>
        )
      })()}

      {/* ── Submissions table ───────────────────────────────────────── */}
      <CCard>
        <CCardBody className="p-0">
          <CTable align="middle" hover responsive className="mb-0 table-modern">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>ID</CTableHeaderCell>
                <CTableHeaderCell>Client</CTableHeaderCell>
                <CTableHeaderCell>Plan / Project</CTableHeaderCell>
                <CTableHeaderCell>Submitted</CTableHeaderCell>
                <CTableHeaderCell className="text-end">Total</CTableHeaderCell>
                <CTableHeaderCell>Status</CTableHeaderCell>
                <CTableHeaderCell></CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {filtered.length > 0 ? filtered.map((s) => (
                <CTableRow key={s.id} role="button" onClick={() => setView(s)}>
                  <CTableDataCell><code style={{ fontSize: 12, color: 'var(--sbg-sage-dark)' }}>{s.id}</code></CTableDataCell>
                  <CTableDataCell>
                    <div className="fw-semibold">{s.client}</div>
                    <div className="small text-muted">{s.email}</div>
                  </CTableDataCell>
                  <CTableDataCell>
                    <div className="fw-semibold">{s.plan}</div>
                    <div className="small text-muted">{s.project}</div>
                  </CTableDataCell>
                  <CTableDataCell className="small text-muted">{fmtDate(s.submitted_at)}</CTableDataCell>
                  <CTableDataCell className="text-end fw-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {fmtCurrency(s.total)}
                    {s.add_ons > 0 && (
                      <div className="small" style={{ color: '#5aab74' }}>+{fmtCurrency(s.add_ons)} add-ons</div>
                    )}
                  </CTableDataCell>
                  <CTableDataCell><StatusChip status={s.status} /></CTableDataCell>
                  <CTableDataCell className="text-end">
                    <CButton size="sm" color="primary" variant="outline" onClick={(e) => { e.stopPropagation(); setView(s) }}>
                      Review
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              )) : (
                <CTableRow>
                  <CTableDataCell colSpan={7} className="text-center text-muted py-5">
                    No submissions match the current filters.
                  </CTableDataCell>
                </CTableRow>
              )}
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>

      {/* ── Detail modal ────────────────────────────────────────────── */}
      <CModal visible={!!view} onClose={() => setView(null)} alignment="center" size="lg">
        {view && (
          <>
            <CModalHeader>
              <CModalTitle>
                <code style={{ fontSize: 13, color: 'var(--sbg-sage-dark)', marginRight: 10 }}>{view.id}</code>
                {view.plan} <span className="text-muted small">— {view.project}</span>
              </CModalTitle>
            </CModalHeader>
            <CModalBody>
              <CRow className="g-3 mb-3">
                <CCol md={6}>
                  <div className="info-block">
                    <div className="info-block__label"><CIcon icon={cilUser} style={{ width: 11, marginRight: 4 }} />Client</div>
                    <div className="info-block__value">{view.client}</div>
                    <div className="info-block__sub">{view.email}</div>
                  </div>
                </CCol>
                <CCol md={6}>
                  <div className="info-block">
                    <div className="info-block__label"><CIcon icon={cilHome} style={{ width: 11, marginRight: 4 }} />Address</div>
                    <div className="info-block__value">{view.address}</div>
                    <div className="info-block__sub">Submitted {fmtDate(view.submitted_at)}</div>
                  </div>
                </CCol>
              </CRow>

              <div className="selections-card mb-3">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <CIcon icon={cilColorPalette} style={{ width: 14, color: 'var(--sbg-sage-dark)' }} />
                  <strong style={{ fontSize: 13 }}>Selections Summary</strong>
                </div>
                {Object.entries(view.selections).map(([group, opts]) => (
                  <div key={group} className="selection-row">
                    <div className="selection-row__group">{group}</div>
                    <div className="selection-row__opts">
                      {opts.map((o, i) => <span key={i} className="selection-pill">{o}</span>)}
                    </div>
                  </div>
                ))}
              </div>

              <CRow className="g-3 mb-3">
                <CCol md={6}>
                  <div className="price-summary-card">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-muted small">Estimated Cost</span>
                      <span className="fw-semibold">{fmtCurrency(view.estimated_cost)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted small">Add-ons</span>
                      <span className="fw-semibold" style={{ color: '#5aab74' }}>+{fmtCurrency(view.add_ons)}</span>
                    </div>
                    <div className="price-summary-card__divider" />
                    <div className="d-flex justify-content-between">
                      <span className="fw-bold">Total</span>
                      <span className="fw-bold" style={{ fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{fmtCurrency(view.total)}</span>
                    </div>
                  </div>
                </CCol>
                <CCol md={6}>
                  <div className="signature-card">
                    <div className="text-muted small mb-1">Digital Signature</div>
                    <div className="signature-card__sig">{view.signature}</div>
                    <div className="signature-card__meta">Signed {fmtDate(view.submitted_at)}</div>
                  </div>
                </CCol>
              </CRow>

              <div className="d-flex align-items-center gap-2">
                <span className="small text-muted">Status:</span>
                <StatusChip status={view.status} />
                <CFormSelect size="sm" style={{ width: 200, marginLeft: 'auto' }}
                  value={view.status} onChange={(e) => updateStatus(view.id, e.target.value)}>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="action_required">Action Required</option>
                </CFormSelect>
              </div>

              {/* Chosen upgrades for this submission (resolved from shared store) */}
              {view.chosenUpgradeIds?.length > 0 && (() => {
                const all = DEMO_UPGRADES[view.planId] || []
                const picked = view.chosenUpgradeIds.map((uid) => all.find((u) => u.id === uid)).filter(Boolean)
                const total = picked.reduce((s, u) => s + u.price, 0)
                if (!picked.length) return null
                return (
                  <div className="selections-card mt-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <CIcon icon={cilTask} style={{ width: 14, color: 'var(--sbg-sage-dark)' }} />
                      <strong style={{ fontSize: 13 }}>Chosen Upgrades</strong>
                      <span className="text-muted small">({picked.length})</span>
                      <span className="ms-auto fw-semibold">+{fmt$(total)}</span>
                    </div>
                    {picked.map((u) => (
                      <div key={u.id} className="selection-row">
                        <div className="selection-row__group" style={{ width: 110, textTransform: 'capitalize' }}>{u.category}</div>
                        <div className="selection-row__opts" style={{ flex: 1 }}>
                          <span className="selection-pill">{u.name}</span>
                        </div>
                        <span className="fw-semibold ms-2" style={{ fontVariantNumeric: 'tabular-nums' }}>{fmt$(u.price)}</span>
                      </div>
                    ))}
                  </div>
                )
              })()}
            </CModalBody>
            <CModalFooter>
              <CButton color="secondary" variant="outline" onClick={() => setView(null)}>Close</CButton>
              <CButton color="secondary" variant="outline" onClick={() => navigate(`/admin/line-items?plan=${view.planId}`)}>
                <CIcon icon={cilCalculator} className="me-1" /> Price Breakdown
              </CButton>
              <CButton color="secondary" variant="outline" onClick={() => navigate(`/admin/upgrades?plan=${view.planId}`)}>
                <CIcon icon={cilTask} className="me-1" /> Upgrades
              </CButton>
              <CButton color="secondary" variant="outline" onClick={() => window.print()}>
                <CIcon icon={cilCloudDownload} className="me-1" /> PDF
              </CButton>
              <CButton color="primary" onClick={() => updateStatus(view.id, 'approved')}>
                Approve
              </CButton>
            </CModalFooter>
          </>
        )}
      </CModal>
    </>
  )
}
