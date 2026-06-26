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
  CFormTextarea, CSpinner, CInputGroup, CInputGroupText,
  CRow, CCol, CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash, cilSearch, cilArrowLeft, cilWarning } from '@coreui/icons'
import { useForm } from 'react-hook-form'
import { pricingApi } from '../../api/pricingApi'
import { useDispatch } from 'react-redux'
import { showSnack } from '../../store/uiSlice'

export default function ZipCodes() {
  const dispatch = useDispatch()
  const [zipFactors, setZipFactors] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [view, setView] = useState('list')
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState(null)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const fetchZips = async () => {
    setIsLoading(true)
    try {
      const res = await pricingApi.getZipFactors({ search, page, page_size: 15 })
      setZipFactors(res.data.results || res.data)
      setMeta(res.data)
    } catch {
      dispatch(showSnack({ message: 'Failed to load ZIP factors.', color: 'danger' }))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchZips() }, [search, page])

  const openCreate = () => {
    setEditing(null)
    reset({ zip_code: '', state: '', region_name: '', multiplier: '1.0000', effective_from: '', effective_to: '', notes: '' })
    setView('form')
  }

  const openEdit = (zf) => {
    setEditing(zf)
    reset({
      zip_code: zf.zip_code, state: zf.state, region_name: zf.region_name,
      multiplier: zf.multiplier, effective_from: zf.effective_from,
      effective_to: zf.effective_to || '', notes: zf.notes || '',
    })
    setView('form')
  }

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const payload = { ...data, effective_to: data.effective_to || null }
      if (editing) {
        await pricingApi.updateZipFactor(editing.id, payload)
        dispatch(showSnack({ message: 'ZIP factor updated.', color: 'success' }))
      } else {
        await pricingApi.createZipFactor(payload)
        dispatch(showSnack({ message: 'ZIP factor created.', color: 'success' }))
      }
      setView('list')
      fetchZips()
    } catch (err) {
      dispatch(showSnack({ message: err.response?.data?.multiplier?.[0] || 'Failed to save.', color: 'danger' }))
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    try {
      await pricingApi.deleteZipFactor(deleteTarget.id)
      dispatch(showSnack({ message: 'ZIP factor deleted.', color: 'warning' }))
      setDeleteTarget(null)
      fetchZips()
    } catch {
      dispatch(showSnack({ message: 'Failed to delete.', color: 'danger' }))
    }
  }

  // ── Form view ──────────────────────────────────────────────────────────────
  if (view === 'form') {
    return (
      <div>
        <div className="d-flex align-items-center gap-3 mb-4">
          <CButton color="secondary" variant="ghost" onClick={() => setView('list')}>
            <CIcon icon={cilArrowLeft} className="me-1" /> Back
          </CButton>
          <div>
            <h4 className="fw-bold mb-0">{editing ? 'Edit ZIP Factor' : 'Add ZIP Factor'}</h4>
            <p className="text-muted mb-0 small">{editing ? `Editing: ${editing.zip_code} — ${editing.region_name}` : 'Set a new regional pricing multiplier'}</p>
          </div>
        </div>

        <CForm onSubmit={handleSubmit(onSubmit)}>
          <CRow>
            <CCol lg={7}>
              <CCard className="mb-4">
                <CCardHeader><strong>ZIP Code Details</strong></CCardHeader>
                <CCardBody>
                  <CRow className="mb-3">
                    <CCol md={6}>
                      <CFormLabel>ZIP Code *</CFormLabel>
                      <CFormInput
                        {...register('zip_code', { required: 'ZIP code is required' })}
                        invalid={!!errors.zip_code}
                        placeholder="90210"
                        className="font-monospace"
                      />
                      {errors.zip_code && <div className="invalid-feedback d-block">{errors.zip_code.message}</div>}
                    </CCol>
                    <CCol md={6}>
                      <CFormLabel>State * (2-letter)</CFormLabel>
                      <CFormInput
                        {...register('state', { required: true, maxLength: 2 })}
                        invalid={!!errors.state}
                        placeholder="CA"
                        maxLength={2}
                        className="text-uppercase"
                      />
                    </CCol>
                  </CRow>

                  <div className="mb-3">
                    <CFormLabel>Region Name</CFormLabel>
                    <CFormInput {...register('region_name')} placeholder="e.g., Southern California" />
                  </div>

                  <div className="mb-3">
                    <CFormLabel>Multiplier *</CFormLabel>
                    <CFormInput
                      type="number" step="0.0001"
                      {...register('multiplier', { required: true, min: 0.0001, max: 10 })}
                      invalid={!!errors.multiplier}
                      placeholder="1.0000"
                    />
                    <div className="form-text">
                      1.0000 = no change &nbsp;|&nbsp; 1.1500 = +15% &nbsp;|&nbsp; 0.9500 = −5%
                    </div>
                  </div>

                  <CRow className="mb-3">
                    <CCol md={6}>
                      <CFormLabel>Effective From *</CFormLabel>
                      <CFormInput type="date" {...register('effective_from', { required: true })} invalid={!!errors.effective_from} />
                    </CCol>
                    <CCol md={6}>
                      <CFormLabel>Effective To</CFormLabel>
                      <CFormInput type="date" {...register('effective_to')} />
                      <div className="form-text">Leave blank if ongoing</div>
                    </CCol>
                  </CRow>

                  <div className="mb-3">
                    <CFormLabel>Notes</CFormLabel>
                    <CFormTextarea {...register('notes')} rows={3} placeholder="Optional notes about this factor..." />
                  </div>
                </CCardBody>
                <CCardFooter className="d-flex gap-2 justify-content-end">
                  <CButton color="secondary" variant="outline" onClick={() => setView('list')}>Cancel</CButton>
                  <CButton type="submit" color="primary" disabled={saving}>
                    {saving && <CSpinner size="sm" className="me-1" />}
                    {editing ? 'Update ZIP Factor' : 'Create ZIP Factor'}
                  </CButton>
                </CCardFooter>
              </CCard>
            </CCol>

            <CCol lg={5}>
              <CCard>
                <CCardHeader><strong>How multipliers work</strong></CCardHeader>
                <CCardBody>
                  <p className="small text-muted mb-3">The final price is calculated as:</p>
                  <div className="bg-light rounded p-3 font-monospace small mb-3">
                    final = base_cost × multiplier + upgrades
                  </div>
                  <table className="table table-sm small">
                    <thead><tr><th>Multiplier</th><th>Effect</th></tr></thead>
                    <tbody>
                      <tr><td className="font-monospace">1.0000</td><td>No change</td></tr>
                      <tr><td className="font-monospace">1.1500</td><td className="text-danger">+15% increase</td></tr>
                      <tr><td className="font-monospace">0.9000</td><td className="text-success">−10% discount</td></tr>
                      <tr><td className="font-monospace">1.2500</td><td className="text-danger">+25% increase</td></tr>
                    </tbody>
                  </table>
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
          <h4 className="fw-bold mb-0">ZIP Code Factors</h4>
          <p className="text-muted mb-0 small">Manage regional pricing multipliers</p>
        </div>
        <CButton color="primary" onClick={openCreate}>
          <CIcon icon={cilPlus} className="me-2" />Add ZIP Factor
        </CButton>
      </div>

      {deleteTarget && (
        <CAlert color="danger" className="d-flex align-items-center justify-content-between mb-3">
          <span>
            <CIcon icon={cilWarning} className="me-2" />
            Delete ZIP <strong>{deleteTarget.zip_code}</strong> ({deleteTarget.region_name})? Cannot be undone.
          </span>
          <div className="d-flex gap-2 ms-3">
            <CButton size="sm" color="secondary" onClick={() => setDeleteTarget(null)}>Cancel</CButton>
            <CButton size="sm" color="danger" onClick={confirmDelete}>Delete</CButton>
          </div>
        </CAlert>
      )}

      <CCard>
        <CCardHeader className="d-flex align-items-center justify-content-between">
          <strong>All ZIP Factors</strong>
          <CInputGroup style={{ width: 300 }}>
            <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
            <CFormInput
              placeholder="Search ZIP, state, region..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </CInputGroup>
        </CCardHeader>
        <CCardBody className="p-0">
          {isLoading ? (
            <div className="d-flex justify-content-center py-5"><CSpinner color="primary" /></div>
          ) : (
            <CTable align="middle" hover responsive className="mb-0">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>ZIP Code</CTableHeaderCell>
                  <CTableHeaderCell>State</CTableHeaderCell>
                  <CTableHeaderCell>Region</CTableHeaderCell>
                  <CTableHeaderCell>Multiplier</CTableHeaderCell>
                  <CTableHeaderCell>Effective From</CTableHeaderCell>
                  <CTableHeaderCell>Effective To</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: 100 }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {zipFactors.length > 0 ? zipFactors.map((zf) => (
                  <CTableRow key={zf.id}>
                    <CTableDataCell className="fw-bold font-monospace">{zf.zip_code}</CTableDataCell>
                    <CTableDataCell>{zf.state}</CTableDataCell>
                    <CTableDataCell>{zf.region_name}</CTableDataCell>
                    <CTableDataCell>
                      <span className={`fw-bold font-monospace ${parseFloat(zf.multiplier) > 1 ? 'text-danger' : parseFloat(zf.multiplier) < 1 ? 'text-success' : ''}`}>
                        ×{parseFloat(zf.multiplier).toFixed(4)}
                      </span>
                    </CTableDataCell>
                    <CTableDataCell className="small">{zf.effective_from}</CTableDataCell>
                    <CTableDataCell className="small text-muted">{zf.effective_to || 'Ongoing'}</CTableDataCell>
                    <CTableDataCell>
                      <CButton size="sm" color="info" variant="ghost" className="me-1" onClick={() => openEdit(zf)}>
                        <CIcon icon={cilPencil} />
                      </CButton>
                      <CButton size="sm" color="danger" variant="ghost" onClick={() => setDeleteTarget(zf)}>
                        <CIcon icon={cilTrash} />
                      </CButton>
                    </CTableDataCell>
                  </CTableRow>
                )) : (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center text-muted py-5">No ZIP factors found.</CTableDataCell>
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
