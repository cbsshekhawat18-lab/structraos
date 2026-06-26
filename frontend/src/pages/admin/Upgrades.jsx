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
import { plansApi } from '../../api/plansApi'
import { upgradesApi } from '../../api/upgradesApi'
import { CSpinner, CAlert } from '@coreui/react'
import {
  CCard, CCardBody, CCardHeader, CButton, CFormInput, CFormLabel,
  CFormSelect, CFormTextarea, CFormCheck, CForm, CRow, CCol, CBadge,
  CInputGroup, CInputGroupText, CModal, CModalHeader, CModalTitle,
  CModalBody, CModalFooter,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilPlus, cilPencil, cilTrash, cilSearch,
  cilHome, cilColorPalette, cilLayers, cilDoor,
  cilTask, cilSettings, cilDrop, cilBolt, cilWindowMaximize,
  cilCheckCircle, cilArrowRight,
} from '@coreui/icons'
import { useForm } from 'react-hook-form'


// ── Category metadata (matches backend Upgrade.CATEGORY_CHOICES) ────────────
const CATEGORIES = [
  { key: 'roof',       label: 'Roof',       icon: cilLayers,        color: '#39414D' },
  { key: 'siding',     label: 'Siding',     icon: cilHome,          color: '#9EB5A8' },
  { key: 'flooring',   label: 'Flooring',   icon: cilColorPalette,  color: '#b08368' },
  { key: 'doors',      label: 'Doors',      icon: cilDoor,          color: '#7d5a44' },
  { key: 'windows',    label: 'Windows',    icon: cilWindowMaximize, color: '#6E7A73' },
  { key: 'kitchen',    label: 'Kitchen',    icon: cilTask,          color: '#e9a83a' },
  { key: 'bathroom',   label: 'Bathroom',   icon: cilDrop,          color: '#5aab74' },
  { key: 'hvac',       label: 'HVAC',       icon: cilSettings,      color: '#82a3a8' },
  { key: 'electrical', label: 'Electrical', icon: cilBolt,          color: '#f0b429' },
  { key: 'plumbing',   label: 'Plumbing',   icon: cilDrop,          color: '#5b8db8' },
  { key: 'other',      label: 'Other',      icon: cilTask,          color: '#8a9499' },
]

const fmt$ = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Upgrades() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // ── Live: plans + upgrades from API ─────────────────────────────────
  const [plans, setPlans] = useState([])
  const [planId, setPlanId] = useState(searchParams.get('plan') || '')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  const reload = useCallback(() => {
    if (!planId) return
    upgradesApi.list({ plan: planId, page_size: 200, ordering: 'sort_order' })
      .then((res) => setItems((res.data.results || res.data).map((u) => ({ ...u, price: parseFloat(u.price) }))))
      .catch((e) => setError(e.response?.data?.detail || 'Failed to load upgrades.'))
  }, [planId])
  useEffect(() => { reload() }, [reload])

  useEffect(() => {
    if (planId && searchParams.get('plan') !== planId) setSearchParams({ plan: planId }, { replace: true })
  }, [planId])

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState(() => new Set(CATEGORIES.map(c => c.key)))

  const [modal, setModal] = useState(null)            // { item?: {...}, category? }
  const [confirmDel, setConfirmDel] = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const plan = plans.find((p) => p.id === planId) || { name: '—', project: '—', projectId: null }

  const filtered = useMemo(() => items.filter((u) =>
    (filter === 'all' || u.category === filter) &&
    (!search || u.name.toLowerCase().includes(search.toLowerCase())
      || u.description.toLowerCase().includes(search.toLowerCase()))
  ), [items, search, filter])

  const totalAll      = items.reduce((s, u) => s + u.price, 0)
  const totalActive   = items.filter((u) => u.is_active).reduce((s, u) => s + u.price, 0)
  const activeCount   = items.filter((u) => u.is_active).length

  const groupedByCat = useMemo(() => {
    const g = {}
    CATEGORIES.forEach((c) => { g[c.key] = [] })
    filtered.forEach((u) => { (g[u.category] = g[u.category] || []).push(u) })
    return g
  }, [filtered])

  const toggleExpand = (key) => setExpanded((s) => {
    const next = new Set(s)
    next.has(key) ? next.delete(key) : next.add(key)
    return next
  })
  const expandAll   = () => setExpanded(new Set(CATEGORIES.map((c) => c.key)))
  const collapseAll = () => setExpanded(new Set())

  // ── CRUD ────────────────────────────────────────────────────────────
  const openAdd = (category = 'roof') => {
    reset({ name: '', description: '', price: '', category, is_active: true })
    setModal({ item: null })
  }
  const openEdit = (item) => {
    reset({ ...item })
    setModal({ item })
  }
  const onSave = async (form) => {
    const payload = { ...form, price: parseFloat(form.price), plan: planId }
    try {
      if (modal.item) await upgradesApi.update(modal.item.id, payload)
      else            await upgradesApi.create(payload)
      setModal(null)
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to save upgrade.') }
  }
  const doDelete = async () => {
    try {
      await upgradesApi.remove(confirmDel.id)
      setConfirmDel(null)
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to delete.') }
  }
  const toggleActive = async (item) => {
    try {
      await upgradesApi.update(item.id, { is_active: !item.is_active })
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to update.') }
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
              Upgrades & Add-ons
            </h4>
          </div>
          <p style={{ margin:0, fontSize:'0.8125rem', color:'var(--sbg-muted)', paddingLeft:13 }}>
            Manage upgrade categories and per-plan pricing. Clients see active upgrades in their configurator.
          </p>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <CFormSelect value={planId} onChange={(e) => setPlanId(e.target.value)} style={{ width: 240 }}>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>{p.name} — {p.project}</option>
            ))}
          </CFormSelect>
          <CButton color="primary" onClick={() => openAdd()}>
            <CIcon icon={cilPlus} className="me-1" /> Upgrade
          </CButton>
        </div>
      </div>

      {/* ── Linked context banner (project + sister-page links) */}
      {plan.project && plan.project !== '—' && (
        <div className="link-context mb-3">
          <div className="link-context__crumbs">
            <span className="link-context__crumb">
              <CIcon icon={cilHome} style={{ width: 11, marginRight: 4 }} />
              {plan.project}
            </span>
          </div>
          <div className="link-context__actions">
            <CButton size="sm" color="secondary" variant="ghost" onClick={() => navigate(`/admin/line-items?plan=${planId}`)}>
              Price Breakdown <CIcon icon={cilArrowRight} style={{ width: 11, marginLeft: 4 }} />
            </CButton>
            <CButton size="sm" color="secondary" variant="ghost" onClick={() => navigate(`/admin/submissions?plan=${planId}`)}>
              Submissions <CIcon icon={cilArrowRight} style={{ width: 11, marginLeft: 4 }} />
            </CButton>
          </div>
        </div>
      )}

      {/* ── KPI strip ───────────────────────────────────────────────── */}
      <CRow className="g-3 mb-4">
        <CCol md={3}>
          <CCard className="kpi-glass">
            <CCardBody className="d-flex align-items-center gap-3">
              <div className="kpi-glass__icon" style={{ background: 'linear-gradient(135deg, #28303D, #39414D)' }}>
                <CIcon icon={cilTask} style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <div>
                <div className="kpi-glass__label">Total Upgrades</div>
                <div className="kpi-glass__value">{items.length}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol md={3}>
          <CCard className="kpi-glass">
            <CCardBody className="d-flex align-items-center gap-3">
              <div className="kpi-glass__icon" style={{ background: 'linear-gradient(135deg, #5aab74, #9EB5A8)' }}>
                <CIcon icon={cilCheckCircle} style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <div>
                <div className="kpi-glass__label">Active</div>
                <div className="kpi-glass__value">{activeCount}<span style={{ fontSize: 13, color: 'var(--sbg-muted)', marginLeft: 6 }}>/ {items.length}</span></div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol md={3}>
          <CCard className="kpi-glass">
            <CCardBody className="d-flex align-items-center gap-3">
              <div className="kpi-glass__icon" style={{ background: 'linear-gradient(135deg, #b08368, #e9a83a)' }}>
                <CIcon icon={cilColorPalette} style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <div>
                <div className="kpi-glass__label">Catalog Value</div>
                <div className="kpi-glass__value">{fmt$(totalAll)}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol md={3}>
          <CCard className="kpi-glass">
            <CCardBody className="d-flex align-items-center gap-3">
              <div className="kpi-glass__icon" style={{ background: 'linear-gradient(135deg, #9EB5A8, #6E7A73)' }}>
                <CIcon icon={cilBolt} style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <div>
                <div className="kpi-glass__label">Active Value</div>
                <div className="kpi-glass__value">{fmt$(totalActive)}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* ── Filter chips ────────────────────────────────────────────── */}
      <div className="status-filter-row mb-3">
        <button
          className={`status-filter${filter === 'all' ? ' status-filter--active' : ''}`}
          style={filter === 'all' ? { '--filter-color': 'var(--sbg-charcoal)' } : {}}
          onClick={() => setFilter('all')}
        >
          All
          <span className="status-filter__count">{items.length}</span>
        </button>
        {CATEGORIES.map((c) => {
          const count = items.filter((u) => u.category === c.key).length
          if (!count) return null
          return (
            <button
              key={c.key}
              className={`status-filter${filter === c.key ? ' status-filter--active' : ''}`}
              style={filter === c.key ? { '--filter-color': c.color } : {}}
              onClick={() => setFilter(c.key)}
            >
              <CIcon icon={c.icon} style={{ width: 12, marginRight: 4 }} />
              {c.label}
              <span className="status-filter__count">{count}</span>
            </button>
          )
        })}

        <CInputGroup style={{ width: 220, marginLeft: 'auto' }}>
          <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
          <CFormInput placeholder="Search upgrades..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </CInputGroup>
        <CButton size="sm" color="secondary" variant="outline" onClick={expandAll}>Expand all</CButton>
        <CButton size="sm" color="secondary" variant="outline" onClick={collapseAll}>Collapse all</CButton>
      </div>

      {/* ── Accordion by category ──────────────────────────────────── */}
      {CATEGORIES.map((cat) => {
        const list = groupedByCat[cat.key] || []
        if (filter !== 'all' && filter !== cat.key) return null
        if (list.length === 0 && filter !== cat.key) return null
        const isOpen = expanded.has(cat.key)
        const total  = list.reduce((s, u) => s + u.price, 0)

        return (
          <CCard key={cat.key} className="mb-3 upgrade-cat">
            <CCardHeader role="button" onClick={() => toggleExpand(cat.key)} className="upgrade-cat__head">
              <div className="d-flex align-items-center gap-2">
                <span className="upgrade-cat__chevron" data-open={isOpen}>›</span>
                <span className="upgrade-cat__icon" style={{ background: cat.color + '22', color: cat.color }}>
                  <CIcon icon={cat.icon} style={{ width: 14 }} />
                </span>
                <strong style={{ fontSize: 14 }}>{cat.label}</strong>
                <CBadge color="light" textColor="dark">{list.length}</CBadge>
              </div>
              <div className="d-flex align-items-center gap-3">
                <span className="text-muted small" style={{ fontVariantNumeric: 'tabular-nums' }}>{fmt$(total)}</span>
                <CButton size="sm" color="primary" variant="ghost"
                  onClick={(e) => { e.stopPropagation(); openAdd(cat.key) }}>
                  <CIcon icon={cilPlus} style={{ width: 12 }} className="me-1" /> Add
                </CButton>
              </div>
            </CCardHeader>
            {isOpen && (
              <CCardBody className="p-0">
                {list.length === 0 ? (
                  <div className="text-center py-4 text-muted small">No upgrades in this category yet.</div>
                ) : (
                  <ul className="upgrade-list">
                    {list.map((u) => (
                      <li key={u.id} className={`upgrade-row${!u.is_active ? ' upgrade-row--off' : ''}`}>
                        <div className="upgrade-row__main">
                          <div className="d-flex align-items-center gap-2">
                            <span className="upgrade-row__name">{u.name}</span>
                            {!u.is_active && <CBadge color="light" textColor="dark" style={{ fontSize: 10 }}>Inactive</CBadge>}
                          </div>
                          {u.description && <div className="upgrade-row__desc">{u.description}</div>}
                        </div>
                        <div className="upgrade-row__price">{fmt$(u.price)}</div>
                        <div className="upgrade-row__actions">
                          <button
                            className="toggle-pill" data-on={u.is_active}
                            onClick={() => toggleActive(u)}
                            title={u.is_active ? 'Deactivate' : 'Activate'}
                          >
                            <span className="toggle-pill__dot" />
                          </button>
                          <CButton size="sm" color="info" variant="ghost" onClick={() => openEdit(u)}>
                            <CIcon icon={cilPencil} style={{ width: 13 }} />
                          </CButton>
                          <CButton size="sm" color="danger" variant="ghost" onClick={() => setConfirmDel(u)}>
                            <CIcon icon={cilTrash} style={{ width: 13 }} />
                          </CButton>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CCardBody>
            )}
          </CCard>
        )
      })}

      {/* ── Edit modal ──────────────────────────────────────────────── */}
      <CModal visible={!!modal} onClose={() => setModal(null)} alignment="center">
        <CModalHeader><CModalTitle>{modal?.item ? 'Edit Upgrade' : 'Add Upgrade'}</CModalTitle></CModalHeader>
        <CForm onSubmit={handleSubmit(onSave)}>
          <CModalBody>
            <div className="text-muted small mb-3">
              Plan: <strong>{plan.name}</strong> · {plan.project}
            </div>
            <CRow className="mb-3">
              <CCol md={8}>
                <CFormLabel>Name *</CFormLabel>
                <CFormInput {...register('name', { required: true })} invalid={!!errors.name}
                  placeholder="e.g., Premium Architectural Shingles" />
              </CCol>
              <CCol md={4}>
                <CFormLabel>Category *</CFormLabel>
                <CFormSelect {...register('category', { required: true })}>
                  {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </CFormSelect>
              </CCol>
            </CRow>
            <div className="mb-3">
              <CFormLabel>Description</CFormLabel>
              <CFormTextarea rows={2} {...register('description')}
                placeholder="Short description shown to clients in the configurator." />
            </div>
            <CRow className="align-items-end">
              <CCol md={6}>
                <CFormLabel>Price ($) *</CFormLabel>
                <CFormInput type="number" step="0.01" min={0}
                  {...register('price', { required: true, min: 0 })}
                  invalid={!!errors.price} placeholder="2500.00" />
              </CCol>
              <CCol md={6}>
                <div className="d-flex align-items-center justify-content-end" style={{ height: 38 }}>
                  <CFormCheck id="is_active" label="Active — visible to clients"
                    {...register('is_active')} defaultChecked />
                </div>
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" variant="outline" onClick={() => setModal(null)}>Cancel</CButton>
            <CButton color="primary" type="submit">{modal?.item ? 'Update' : 'Add'} Upgrade</CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* ── Confirm delete ──────────────────────────────────────────── */}
      <CModal visible={!!confirmDel} onClose={() => setConfirmDel(null)} alignment="center" size="sm">
        <CModalHeader><CModalTitle>Delete upgrade?</CModalTitle></CModalHeader>
        <CModalBody>Remove <strong>{confirmDel?.name}</strong> ({fmt$(confirmDel?.price || 0)})?</CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="outline" onClick={() => setConfirmDel(null)}>Cancel</CButton>
          <CButton color="danger" onClick={doDelete}>Delete</CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}
