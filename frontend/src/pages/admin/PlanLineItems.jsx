/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useMemo, useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  CCard, CCardBody, CCardHeader, CCardFooter, CButton, CTable, CTableHead,
  CTableRow, CTableHeaderCell, CTableBody, CTableDataCell, CFormInput,
  CFormLabel, CFormSelect, CForm, CRow, CCol, CBadge, CInputGroup,
  CInputGroupText, CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter,
  CSpinner, CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilPlus, cilPencil, cilTrash, cilSearch, cilCloudDownload,
  cilCalculator, cilSwapVertical, cilArrowRight, cilHome,
} from '@coreui/icons'
import { useForm } from 'react-hook-form'
import { plansApi } from '../../api/plansApi'
import { lineItemsApi } from '../../api/lineItemsApi'

const CATEGORY_COLORS = {
  Admin:      '#8a9499',
  Interior:   '#9EB5A8',
  Exterior:   '#b08368',
  Structure:  '#39414D',
  Electrical: '#e9a83a',
  Site:       '#6E7A73',
  General:    '#5aab74',
}

const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function PlanLineItems() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // ── Live: plans + line items from API ───────────────────────────────
  const [plans, setPlans] = useState([])
  const [planId, setPlanId] = useState(searchParams.get('plan') || '')
  const [planItems, setPlanItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load plans once
  useEffect(() => {
    plansApi.getPlans({ page_size: 50, ordering: 'name' })
      .then((res) => {
        const list = res.data.results || res.data
        const mapped = list.map((p) => ({ id: p.id, name: p.name, project: p.project_name || '—', projectId: p.project }))
        setPlans(mapped)
        if (!planId && mapped.length) setPlanId(mapped[0].id)
        if (planId && !mapped.find((p) => p.id === planId) && mapped.length) setPlanId(mapped[0].id)
      })
      .catch((e) => setError(e.response?.data?.detail || 'Failed to load plans.'))
      .finally(() => setLoading(false))
  }, [])

  // Load line items whenever plan changes
  const reloadItems = useCallback(() => {
    if (!planId) return
    lineItemsApi.list({ plan: planId, page_size: 200, ordering: 'sort_order' })
      .then((res) => setPlanItems((res.data.results || res.data).map((it) => ({ ...it, amount: parseFloat(it.amount) }))))
      .catch((e) => setError(e.response?.data?.detail || 'Failed to load line items.'))
  }, [planId])

  useEffect(() => { reloadItems() }, [reloadItems])

  // Keep URL in sync so deep links + back/forward work
  useEffect(() => {
    if (planId && searchParams.get('plan') !== planId) {
      setSearchParams({ plan: planId }, { replace: true })
    }
  }, [planId])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort]     = useState({ key: 'name', dir: 'asc' })
  const [modal, setModal]   = useState(null)   // { item?: {} } | null
  const [confirmDel, setConfirmDel] = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const plan = plans.find((p) => p.id === planId) || { name: '—', project: '—', projectId: null }
  // planItems comes from state (loaded by reloadItems)

  const categories = useMemo(() => Array.from(new Set(planItems.map((i) => i.category))).sort(), [planItems])

  const filtered = useMemo(() => {
    let list = planItems.filter((i) =>
      (filter === 'all' || i.category === filter) &&
      (!search || i.name.toLowerCase().includes(search.toLowerCase()))
    )
    list.sort((a, b) => {
      const va = a[sort.key], vb = b[sort.key]
      const cmp = typeof va === 'string' ? va.localeCompare(vb) : va - vb
      return sort.dir === 'asc' ? cmp : -cmp
    })
    return list
  }, [planItems, search, filter, sort])

  const total          = planItems.reduce((s, i) => s + i.amount, 0)
  const totalFiltered  = filtered.reduce((s, i) => s + i.amount, 0)
  const byCategory     = categories.map((c) => ({
    name: c,
    total: planItems.filter((i) => i.category === c).reduce((s, i) => s + i.amount, 0),
    count: planItems.filter((i) => i.category === c).length,
  }))

  const openAdd  = () => { reset({ name: '', amount: '', category: categories[0] || 'General' }); setModal({ item: null }) }
  const openEdit = (item) => { reset({ ...item }); setModal({ item }) }
  const onSave = async (form) => {
    const payload = { name: form.name, amount: parseFloat(form.amount), category: form.category, plan: planId }
    try {
      if (modal.item) await lineItemsApi.update(modal.item.id, payload)
      else            await lineItemsApi.create(payload)
      setModal(null)
      reloadItems()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to save line item.') }
  }
  const doDelete = async () => {
    try {
      await lineItemsApi.remove(confirmDel.id)
      setConfirmDel(null)
      reloadItems()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to delete.') }
  }

  const toggleSort = (key) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))

  // Export the currently visible line items as a CSV download (no backend needed).
  const exportCsv = () => {
    if (!filtered.length) { alert('No line items to export.'); return }
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`
    const rows = [
      ['Item', 'Category', 'Amount'],
      ...filtered.map((i) => [i.name, i.category, i.amount.toFixed(2)]),
      ['Total', '', totalFiltered.toFixed(2)],
    ]
    const csv = rows.map((r) => r.map(esc).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `price-breakdown-${(plan.name || 'plan').replace(/\s+/g, '-').toLowerCase()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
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
              Price Breakdown
            </h4>
          </div>
          <p style={{ margin:0, fontSize:'0.8125rem', color:'var(--sbg-muted)', paddingLeft:13 }}>
            Manage line-item costs that compose the estimated price for each plan.
          </p>
        </div>

        <div className="d-flex gap-2 align-items-center">
          <CFormSelect value={planId} onChange={(e) => setPlanId(e.target.value)} style={{ width: 220 }}>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>{p.name} — {p.project}</option>
            ))}
          </CFormSelect>
          <CButton color="secondary" variant="outline" onClick={exportCsv}>
            <CIcon icon={cilCloudDownload} className="me-1" /> Export
          </CButton>
          <CButton color="primary" onClick={openAdd}>
            <CIcon icon={cilPlus} className="me-1" /> Item
          </CButton>
        </div>
      </div>

      {/* ── Linked context banner (project name + sister-page links) */}
      {plan.project && plan.project !== '—' && (
        <div className="link-context mb-3">
          <div className="link-context__crumbs">
            <span className="link-context__crumb">
              <CIcon icon={cilHome} style={{ width: 11, marginRight: 4 }} />
              {plan.project}
            </span>
          </div>
          <div className="link-context__actions">
            <CButton size="sm" color="secondary" variant="ghost" onClick={() => navigate(`/admin/upgrades?plan=${planId}`)}>
              Upgrades <CIcon icon={cilArrowRight} style={{ width: 11, marginLeft: 4 }} />
            </CButton>
            <CButton size="sm" color="secondary" variant="ghost" onClick={() => navigate(`/admin/submissions?plan=${planId}`)}>
              Submissions <CIcon icon={cilArrowRight} style={{ width: 11, marginLeft: 4 }} />
            </CButton>
          </div>
        </div>
      )}

      {/* ── KPI strip ───────────────────────────────────────────────── */}
      <CRow className="g-3 mb-4">
        <CCol md={4}>
          <CCard className="kpi-glass">
            <CCardBody className="d-flex align-items-center gap-3">
              <div className="kpi-glass__icon" style={{ background: 'linear-gradient(135deg, #28303D, #39414D)' }}>
                <CIcon icon={cilCalculator} style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <div>
                <div className="kpi-glass__label">Plan Total</div>
                <div className="kpi-glass__value">${fmt(total)}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol md={4}>
          <CCard className="kpi-glass">
            <CCardBody className="d-flex align-items-center gap-3">
              <div className="kpi-glass__icon" style={{ background: 'linear-gradient(135deg, #9EB5A8, #6E7A73)' }}>
                <CIcon icon={cilCalculator} style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <div>
                <div className="kpi-glass__label">Line Items</div>
                <div className="kpi-glass__value">{planItems.length}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol md={4}>
          <CCard className="kpi-glass">
            <CCardBody className="d-flex align-items-center gap-3">
              <div className="kpi-glass__icon" style={{ background: 'linear-gradient(135deg, #b08368, #e9a83a)' }}>
                <CIcon icon={cilCalculator} style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <div>
                <div className="kpi-glass__label">Categories</div>
                <div className="kpi-glass__value">{categories.length}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CRow className="g-3">
        {/* ── Items table ────────────────────────────────────────── */}
        <CCol lg={8}>
          <CCard>
            <CCardHeader className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <strong>{plan.name}</strong>
                <CBadge color="light" textColor="dark">{plan.project}</CBadge>
              </div>
              <div className="d-flex gap-2">
                <CFormSelect size="sm" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: 160 }}>
                  <option value="all">All categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </CFormSelect>
                <CInputGroup size="sm" style={{ width: 220 }}>
                  <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
                  <CFormInput placeholder="Search items..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </CInputGroup>
              </div>
            </CCardHeader>
            <CCardBody className="p-0">
              <CTable align="middle" hover responsive className="mb-0 table-modern">
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell role="button" onClick={() => toggleSort('name')}>
                      Item <CIcon icon={cilSwapVertical} style={{ width: 10, opacity: 0.5 }} />
                    </CTableHeaderCell>
                    <CTableHeaderCell>Category</CTableHeaderCell>
                    <CTableHeaderCell role="button" onClick={() => toggleSort('amount')} className="text-end">
                      Amount <CIcon icon={cilSwapVertical} style={{ width: 10, opacity: 0.5 }} />
                    </CTableHeaderCell>
                    <CTableHeaderCell style={{ width: 90 }}></CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {filtered.length > 0 ? filtered.map((item) => (
                    <CTableRow key={item.id}>
                      <CTableDataCell className="fw-semibold">{item.name}</CTableDataCell>
                      <CTableDataCell>
                        <span className="cat-pill" style={{ background: (CATEGORY_COLORS[item.category] || '#999') + '22', color: CATEGORY_COLORS[item.category] || '#444' }}>
                          <span className="cat-pill__dot" style={{ background: CATEGORY_COLORS[item.category] || '#999' }} />
                          {item.category}
                        </span>
                      </CTableDataCell>
                      <CTableDataCell className="text-end fw-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                        ${fmt(item.amount)}
                      </CTableDataCell>
                      <CTableDataCell className="text-end">
                        <CButton size="sm" color="info" variant="ghost" onClick={() => openEdit(item)}>
                          <CIcon icon={cilPencil} />
                        </CButton>
                        <CButton size="sm" color="danger" variant="ghost" onClick={() => setConfirmDel(item)}>
                          <CIcon icon={cilTrash} />
                        </CButton>
                      </CTableDataCell>
                    </CTableRow>
                  )) : (
                    <CTableRow>
                      <CTableDataCell colSpan={4} className="text-center text-muted py-5">
                        No line items match your filters.
                      </CTableDataCell>
                    </CTableRow>
                  )}
                </CTableBody>
              </CTable>
            </CCardBody>
            <CCardFooter className="d-flex justify-content-between align-items-center">
              <span className="text-muted small">
                Showing {filtered.length} of {planItems.length} items
              </span>
              <div className="text-end">
                <div className="text-muted small">Filtered subtotal</div>
                <div className="fw-bold" style={{ fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>${fmt(totalFiltered)}</div>
              </div>
            </CCardFooter>
          </CCard>
        </CCol>

        {/* ── Category breakdown ─────────────────────────────────── */}
        <CCol lg={4}>
          <CCard>
            <CCardHeader><strong>Category Breakdown</strong></CCardHeader>
            <CCardBody>
              {byCategory.length === 0 ? (
                <p className="text-muted small mb-0">No data yet.</p>
              ) : byCategory.map((c) => {
                const pct = total ? (c.total / total) * 100 : 0
                const color = CATEGORY_COLORS[c.name] || '#999'
                return (
                  <div key={c.name} className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div className="d-flex align-items-center gap-2">
                        <span style={{ width: 8, height: 8, borderRadius: 99, background: color }} />
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</span>
                        <span style={{ fontSize: 11, color: 'var(--sbg-muted)' }}>({c.count})</span>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                        ${fmt(c.total)}
                      </span>
                    </div>
                    <div style={{ height: 6, background: 'var(--sbg-sage-xlight)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, transition: 'width .5s' }} />
                    </div>
                  </div>
                )
              })}
            </CCardBody>
            <CCardFooter className="d-flex justify-content-between">
              <span className="fw-semibold">Total</span>
              <span className="fw-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>${fmt(total)}</span>
            </CCardFooter>
          </CCard>
        </CCol>
      </CRow>

      {/* ── Item modal ──────────────────────────────────────────────── */}
      <CModal visible={!!modal} onClose={() => setModal(null)} alignment="center">
        <CModalHeader>
          <CModalTitle>{modal?.item ? 'Edit Line Item' : 'Add Line Item'}</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit(onSave)}>
          <CModalBody>
            <div className="mb-3">
              <CFormLabel>Item Name *</CFormLabel>
              <CFormInput {...register('name', { required: true })} invalid={!!errors.name}
                placeholder="e.g., Cabinets" />
            </div>
            <CRow>
              <CCol md={6}>
                <CFormLabel>Amount ($) *</CFormLabel>
                <CFormInput type="number" step="0.01"
                  {...register('amount', { required: true, min: 0 })}
                  invalid={!!errors.amount} placeholder="1850.00" />
              </CCol>
              <CCol md={6}>
                <CFormLabel>Category</CFormLabel>
                <CFormSelect {...register('category')}>
                  {Object.keys(CATEGORY_COLORS).map((c) => <option key={c}>{c}</option>)}
                </CFormSelect>
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" variant="outline" onClick={() => setModal(null)}>Cancel</CButton>
            <CButton color="primary" type="submit">{modal?.item ? 'Update' : 'Add'} Item</CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* ── Confirm delete ──────────────────────────────────────────── */}
      <CModal visible={!!confirmDel} onClose={() => setConfirmDel(null)} alignment="center" size="sm">
        <CModalHeader><CModalTitle>Delete Item?</CModalTitle></CModalHeader>
        <CModalBody>Remove <strong>{confirmDel?.name}</strong> (${fmt(confirmDel?.amount || 0)})?</CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="outline" onClick={() => setConfirmDel(null)}>Cancel</CButton>
          <CButton color="danger" onClick={doDelete}>Delete</CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}
