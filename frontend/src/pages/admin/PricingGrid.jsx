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
  CFormTextarea, CSpinner, CBadge, CAlert, CRow, CCol,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilLockLocked, cilLockUnlocked, cilArrowLeft, cilWarning } from '@coreui/icons'
import { useForm } from 'react-hook-form'
import { pricingApi } from '../../api/pricingApi'
import { useDispatch } from 'react-redux'
import { showSnack } from '../../store/uiSlice'

export default function PricingGrid() {
  const dispatch = useDispatch()
  const [versions, setVersions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [view, setView] = useState('list')
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const fetchVersions = async () => {
    setIsLoading(true)
    try {
      const res = await pricingApi.getVersions({ page_size: 20 })
      setVersions(res.data.results || res.data)
    } catch {
      dispatch(showSnack({ message: 'Failed to load pricing versions.', color: 'danger' }))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchVersions() }, [])

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      let parsedData = {}
      try { parsedData = JSON.parse(data.data_json || '{}') } catch {
        dispatch(showSnack({ message: 'Invalid JSON in data field.', color: 'danger' }))
        setSaving(false)
        return
      }
      await pricingApi.createVersion({ ...data, data_json: parsedData })
      dispatch(showSnack({ message: 'Pricing version created.', color: 'success' }))
      reset()
      setView('list')
      fetchVersions()
    } catch {
      dispatch(showSnack({ message: 'Failed to create version.', color: 'danger' }))
    } finally {
      setSaving(false)
    }
  }

  const handleLock = async (id) => {
    try {
      await pricingApi.lockVersion(id)
      dispatch(showSnack({ message: 'Version locked.', color: 'warning' }))
      fetchVersions()
    } catch {
      dispatch(showSnack({ message: 'Failed to lock version.', color: 'danger' }))
    }
  }

  const handleUnlock = async (id) => {
    try {
      await pricingApi.unlockVersion(id)
      dispatch(showSnack({ message: 'Version unlocked.', color: 'success' }))
      fetchVersions()
    } catch {
      dispatch(showSnack({ message: 'Failed to unlock version.', color: 'danger' }))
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
            <h4 className="fw-bold mb-0">New Pricing Version</h4>
            <p className="text-muted mb-0 small">Create a new version-controlled pricing configuration</p>
          </div>
        </div>

        <CForm onSubmit={handleSubmit(onSubmit)}>
          <CRow>
            <CCol lg={7}>
              <CCard className="mb-4">
                <CCardHeader><strong>Version Details</strong></CCardHeader>
                <CCardBody>
                  <div className="mb-3">
                    <CFormLabel>Label *</CFormLabel>
                    <CFormInput
                      {...register('label', { required: 'Label is required' })}
                      invalid={!!errors.label}
                      placeholder="e.g., Q1 2026 Pricing"
                    />
                    {errors.label && <div className="invalid-feedback d-block">{errors.label.message}</div>}
                  </div>

                  <div className="mb-3">
                    <CFormLabel>Pricing Data (JSON)</CFormLabel>
                    <CFormTextarea
                      {...register('data_json')}
                      rows={10}
                      placeholder={`{\n  "base_rates": {},\n  "adjustments": {}\n}`}
                      className="font-monospace"
                      style={{ fontSize: '0.8rem' }}
                    />
                    <div className="form-text">Enter valid JSON for pricing configuration. Leave blank for empty object.</div>
                  </div>

                  <div className="mb-3">
                    <CFormLabel>Notes</CFormLabel>
                    <CFormTextarea {...register('notes')} rows={3} placeholder="What changed in this version?" />
                  </div>
                </CCardBody>
                <CCardFooter className="d-flex gap-2 justify-content-end">
                  <CButton color="secondary" variant="outline" onClick={() => setView('list')}>Cancel</CButton>
                  <CButton type="submit" color="primary" disabled={saving}>
                    {saving && <CSpinner size="sm" className="me-1" />}
                    Create Version
                  </CButton>
                </CCardFooter>
              </CCard>
            </CCol>

            <CCol lg={5}>
              <CCard>
                <CCardHeader><strong>Version Rules</strong></CCardHeader>
                <CCardBody>
                  <ul className="small text-muted ps-3">
                    <li className="mb-2">Each version gets an auto-incremented version number.</li>
                    <li className="mb-2">Versions start <strong>unlocked</strong> — you can edit data before locking.</li>
                    <li className="mb-2">Once <strong>locked</strong>, the version becomes immutable and production-safe.</li>
                    <li className="mb-2">Projects reference a specific version — locking protects existing quotes.</li>
                    <li>Unlock is available but use with caution on active projects.</li>
                  </ul>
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
          <h4 className="fw-bold mb-0">Pricing Grid</h4>
          <p className="text-muted mb-0 small">Version-controlled pricing configurations</p>
        </div>
        <CButton color="primary" onClick={() => { reset(); setView('form') }}>
          <CIcon icon={cilPlus} className="me-2" />New Version
        </CButton>
      </div>

      <CCard>
        <CCardHeader><strong>All Versions</strong></CCardHeader>
        <CCardBody className="p-0">
          {isLoading ? (
            <div className="d-flex justify-content-center py-5"><CSpinner color="primary" /></div>
          ) : (
            <CTable align="middle" hover responsive className="mb-0">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Version</CTableHeaderCell>
                  <CTableHeaderCell>Label</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Locked By</CTableHeaderCell>
                  <CTableHeaderCell>Created</CTableHeaderCell>
                  <CTableHeaderCell>Notes</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: 120 }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {versions.length > 0 ? versions.map((v) => (
                  <CTableRow key={v.id}>
                    <CTableDataCell>
                      <CBadge color="primary" className="font-monospace">v{v.version_no}</CBadge>
                    </CTableDataCell>
                    <CTableDataCell className="fw-semibold">{v.label}</CTableDataCell>
                    <CTableDataCell>
                      <CBadge color={v.locked ? 'danger' : 'success'}>
                        {v.locked ? '🔒 Locked' : '🔓 Unlocked'}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell className="text-muted small">{v.locked_by_name || '—'}</CTableDataCell>
                    <CTableDataCell className="text-muted small">
                      {v.created_at ? new Date(v.created_at).toLocaleDateString() : '—'}
                    </CTableDataCell>
                    <CTableDataCell className="text-muted small">{v.notes || '—'}</CTableDataCell>
                    <CTableDataCell>
                      {v.locked ? (
                        <CButton size="sm" color="warning" variant="outline" onClick={() => handleUnlock(v.id)}>
                          <CIcon icon={cilLockUnlocked} className="me-1" />Unlock
                        </CButton>
                      ) : (
                        <CButton size="sm" color="danger" variant="outline" onClick={() => handleLock(v.id)}>
                          <CIcon icon={cilLockLocked} className="me-1" />Lock
                        </CButton>
                      )}
                    </CTableDataCell>
                  </CTableRow>
                )) : (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center text-muted py-5">
                      No pricing versions yet. Create the first one.
                    </CTableDataCell>
                  </CTableRow>
                )}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard>
    </div>
  )
}
