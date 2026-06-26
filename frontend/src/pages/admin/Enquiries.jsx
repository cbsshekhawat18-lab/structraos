/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CCard, CCardBody, CCardHeader, CCardFooter,
  CButton, CTable, CTableHead, CTableRow, CTableHeaderCell,
  CTableBody, CTableDataCell, CFormSelect, CFormTextarea,
  CFormLabel, CSpinner, CBadge, CInputGroup, CInputGroupText,
  CFormInput, CRow, CCol, CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilSearch, cilArrowLeft, cilCheck, cilX, cilReload } from '@coreui/icons'
import {
  fetchEnquiries, updateEnquiryStatus, fetchEnquiryById,
  selectEnquiries, selectCurrentEnquiry, selectEnquiryLoading, selectEnquiryMeta,
} from '../../store/enquirySlice'
import { showSnack } from '../../store/uiSlice'
import StatusBadge from '../../components/StatusBadge'

const STATUS_FILTERS = ['draft', 'submitted', 'under_review', 'updated', 'approved', 'rejected']

const STATUS_COLOR = {
  draft: 'secondary', submitted: 'info', under_review: 'warning',
  updated: 'primary', approved: 'success', rejected: 'danger',
}

export default function Enquiries() {
  const dispatch = useDispatch()
  const enquiries = useSelector(selectEnquiries)
  const current = useSelector(selectCurrentEnquiry)
  const isLoading = useSelector(selectEnquiryLoading)
  const meta = useSelector(selectEnquiryMeta)

  const [view, setView] = useState('list')   // 'list' | 'detail'
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [reviewAction, setReviewAction] = useState('')
  const [reviewNotes, setReviewNotes] = useState('')
  const [reviewStaffNotes, setReviewStaffNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)

  useEffect(() => {
    dispatch(fetchEnquiries({ status: statusFilter, search, page, page_size: 10 }))
  }, [dispatch, statusFilter, search, page])

  const handleViewEnquiry = async (enquiry) => {
    setLoadingDetail(true)
    setReviewAction('')
    setReviewNotes('')
    setReviewStaffNotes('')
    await dispatch(fetchEnquiryById(enquiry.id))
    setLoadingDetail(false)
    setView('detail')
  }

  const handleReview = async () => {
    if (!reviewAction) {
      dispatch(showSnack({ message: 'Please select an action.', color: 'warning' }))
      return
    }
    setSubmitting(true)
    const result = await dispatch(updateEnquiryStatus({
      id: current.id,
      action: reviewAction,
      notes: reviewNotes,
      staff_notes: reviewStaffNotes,
    }))
    setSubmitting(false)
    if (!result.error) {
      dispatch(showSnack({ message: `Enquiry ${reviewAction.replace('_', ' ')}d successfully.`, color: 'success' }))
      setView('list')
      dispatch(fetchEnquiries({ status: statusFilter, search, page, page_size: 10 }))
    } else {
      dispatch(showSnack({ message: 'Review action failed.', color: 'danger' }))
    }
  }

  // ── Detail view ────────────────────────────────────────────────────────────
  if (view === 'detail') {
    return (
      <div>
        <div className="d-flex align-items-center gap-3 mb-4">
          <CButton color="secondary" variant="ghost" onClick={() => setView('list')}>
            <CIcon icon={cilArrowLeft} className="me-1" /> Back
          </CButton>
          <div>
            <h4 className="fw-bold mb-0">Enquiry Review</h4>
            <p className="text-muted mb-0 small">
              {current ? `${current.project_info?.client_name || 'Client'} — ${current.project_info?.plan_name || 'Plan'}` : 'Loading...'}
            </p>
          </div>
        </div>

        {loadingDetail || !current ? (
          <div className="d-flex justify-content-center py-5"><CSpinner color="primary" /></div>
        ) : (
          <CRow>
            <CCol lg={7}>
              {/* Enquiry Info */}
              <CCard className="mb-4">
                <CCardHeader><strong>Enquiry Details</strong></CCardHeader>
                <CCardBody>
                  <CRow className="mb-3">
                    <CCol md={6}>
                      <div className="text-muted small mb-1">Client</div>
                      <div className="fw-semibold">{current.project_info?.client_name || '—'}</div>
                    </CCol>
                    <CCol md={6}>
                      <div className="text-muted small mb-1">Status</div>
                      <CBadge color={STATUS_COLOR[current.status] || 'secondary'}>
                        {current.status?.replace(/_/g, ' ')}
                      </CBadge>
                    </CCol>
                  </CRow>
                  <CRow className="mb-3">
                    <CCol md={6}>
                      <div className="text-muted small mb-1">House Plan</div>
                      <div className="fw-semibold">{current.project_info?.plan_name || '—'}</div>
                    </CCol>
                    <CCol md={6}>
                      <div className="text-muted small mb-1">ZIP Code</div>
                      <div className="fw-semibold font-monospace">{current.project_info?.zip_code || '—'}</div>
                    </CCol>
                  </CRow>
                  <CRow className="mb-3">
                    <CCol md={6}>
                      <div className="text-muted small mb-1">Revision Count</div>
                      <div>
                        {current.revision_count > 0
                          ? <CBadge color="warning">{current.revision_count} revision{current.revision_count > 1 ? 's' : ''}</CBadge>
                          : <span className="text-muted">None</span>}
                      </div>
                    </CCol>
                    <CCol md={6}>
                      <div className="text-muted small mb-1">Submitted</div>
                      <div className="small">{current.submitted_at ? new Date(current.submitted_at).toLocaleString() : '—'}</div>
                    </CCol>
                  </CRow>

                  {current.selection && (
                    <div className="p-3 rounded mb-3" style={{ backgroundColor: '#f8f9fa' }}>
                      <div className="text-muted small mb-1">Upgrades Total</div>
                      <div className="fw-bold text-success fs-5">
                        ${parseFloat(current.selection.total_upgrades_cost || 0).toLocaleString()}
                      </div>
                    </div>
                  )}

                  {current.notes && (
                    <div>
                      <div className="text-muted small mb-1">Client Notes</div>
                      <div className="p-3 border rounded small">{current.notes}</div>
                    </div>
                  )}
                </CCardBody>
              </CCard>

              {/* Previous staff notes */}
              {current.staff_notes && (
                <CCard className="mb-4">
                  <CCardHeader><strong>Previous Staff Notes</strong></CCardHeader>
                  <CCardBody>
                    <p className="small mb-0">{current.staff_notes}</p>
                  </CCardBody>
                </CCard>
              )}
            </CCol>

            <CCol lg={5}>
              {/* Review Action */}
              {['submitted', 'under_review', 'updated'].includes(current.status) ? (
                <CCard>
                  <CCardHeader><strong>Review Action</strong></CCardHeader>
                  <CCardBody>
                    <div className="mb-3">
                      <CFormLabel>Decision *</CFormLabel>
                      <CFormSelect value={reviewAction} onChange={(e) => setReviewAction(e.target.value)}>
                        <option value="">Select action...</option>
                        <option value="approve">Approve</option>
                        <option value="reject">Reject</option>
                        <option value="request_revision">Request Revision</option>
                      </CFormSelect>
                    </div>

                    <div className="mb-3">
                      <CFormLabel>Client Notes</CFormLabel>
                      <CFormTextarea
                        rows={3}
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Visible to the client..."
                      />
                    </div>

                    <div className="mb-3">
                      <CFormLabel>Internal Staff Notes</CFormLabel>
                      <CFormTextarea
                        rows={2}
                        value={reviewStaffNotes}
                        onChange={(e) => setReviewStaffNotes(e.target.value)}
                        placeholder="Internal only — not shown to client..."
                      />
                    </div>
                  </CCardBody>
                  <CCardFooter className="d-flex gap-2 justify-content-end">
                    <CButton color="secondary" variant="outline" onClick={() => setView('list')}>Cancel</CButton>
                    <CButton color="primary" disabled={submitting || !reviewAction} onClick={handleReview}>
                      {submitting && <CSpinner size="sm" className="me-1" />}
                      Submit Review
                    </CButton>
                  </CCardFooter>
                </CCard>
              ) : (
                <CCard>
                  <CCardHeader><strong>Review Action</strong></CCardHeader>
                  <CCardBody>
                    <CAlert color={current.status === 'approved' ? 'success' : current.status === 'rejected' ? 'danger' : 'secondary'} className="mb-0 small">
                      This enquiry is <strong>{current.status?.replace(/_/g, ' ')}</strong> and cannot be reviewed again.
                    </CAlert>
                  </CCardBody>
                </CCard>
              )}
            </CCol>
          </CRow>
        )}
      </div>
    )
  }

  // ── List view ──────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Enquiries</h4>
          <p className="text-muted mb-0 small">Manage and review client enquiries</p>
        </div>
      </div>

      <CCard>
        <CCardHeader className="d-flex align-items-center gap-3">
          <strong>All Enquiries</strong>
          <div className="d-flex gap-2 ms-auto">
            <CFormSelect
              style={{ width: 200 }}
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            >
              <option value="">All Statuses</option>
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
              ))}
            </CFormSelect>
            <div className="input-group" style={{ width: 260 }}>
              <span className="input-group-text"><CIcon icon={cilSearch} /></span>
              <input
                className="form-control"
                placeholder="Search enquiries..."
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
                  <CTableHeaderCell>Client</CTableHeaderCell>
                  <CTableHeaderCell>Plan</CTableHeaderCell>
                  <CTableHeaderCell>ZIP</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Revisions</CTableHeaderCell>
                  <CTableHeaderCell>Submitted</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: 100 }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {enquiries.length > 0 ? enquiries.map((e) => (
                  <CTableRow key={e.id}>
                    <CTableDataCell className="fw-semibold">{e.project_info?.client_name || '—'}</CTableDataCell>
                    <CTableDataCell>{e.project_info?.plan_name || '—'}</CTableDataCell>
                    <CTableDataCell className="font-monospace">{e.project_info?.zip_code || '—'}</CTableDataCell>
                    <CTableDataCell>
                      <CBadge color={STATUS_COLOR[e.status] || 'secondary'}>
                        {e.status?.replace(/_/g, ' ')}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell>
                      {e.revision_count > 0
                        ? <CBadge color="warning">{e.revision_count}</CBadge>
                        : <span className="text-muted">0</span>}
                    </CTableDataCell>
                    <CTableDataCell className="text-muted small">
                      {e.submitted_at ? new Date(e.submitted_at).toLocaleDateString() : '—'}
                    </CTableDataCell>
                    <CTableDataCell>
                      <CButton size="sm" color="primary" variant="outline" onClick={() => handleViewEnquiry(e)}>
                        Review
                      </CButton>
                    </CTableDataCell>
                  </CTableRow>
                )) : (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center text-muted py-5">
                      No enquiries found.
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
