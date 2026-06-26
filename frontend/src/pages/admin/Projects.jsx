/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import React, { useEffect, useState } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CFormSelect,
  CSpinner,
  CInputGroup,
  CInputGroupText,
  CFormInput,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilSearch } from '@coreui/icons'
import { projectsApi } from '../../api/projectsApi'
import { useDispatch } from 'react-redux'
import { showSnack } from '../../store/uiSlice'
import StatusBadge from '../../components/StatusBadge'

const PROJECT_STATUSES = ['pending', 'active', 'on_hold', 'completed', 'cancelled']

const Projects = () => {
  const dispatch = useDispatch()
  const [projects, setProjects] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState(null)

  const fetchProjects = async () => {
    setIsLoading(true)
    try {
      const res = await projectsApi.getProjects({
        search, status: statusFilter, page, page_size: 15,
      })
      setProjects(res.data.results || res.data)
      setMeta(res.data)
    } catch {
      dispatch(showSnack({ message: 'Failed to load projects.', color: 'danger' }))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchProjects() }, [search, statusFilter, page])

  const handleStatusChange = async (id, newStatus) => {
    try {
      await projectsApi.updateStatus(id, newStatus)
      dispatch(showSnack({ message: 'Project status updated.', color: 'success' }))
      fetchProjects()
    } catch {
      dispatch(showSnack({ message: 'Failed to update status.', color: 'danger' }))
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="mb-0 fw-bold" style={{ color: '#1F4E79' }}>Projects</h2>
        <p className="text-muted mb-0">Manage client projects</p>
      </div>

      <CCard className="shadow-sm">
        <CCardBody>
          <div className="d-flex gap-3 mb-3">
            <CInputGroup style={{ maxWidth: '300px' }}>
              <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
              <CFormInput
                placeholder="Search projects..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              />
            </CInputGroup>
            <CFormSelect
              style={{ maxWidth: '200px' }}
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            >
              <option value="">All Statuses</option>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </CFormSelect>
          </div>

          {isLoading ? (
            <div className="d-flex justify-content-center py-4">
              <CSpinner color="primary" />
            </div>
          ) : (
            <>
              <CTable hover responsive>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Client</CTableHeaderCell>
                    <CTableHeaderCell>Plan</CTableHeaderCell>
                    <CTableHeaderCell>ZIP Code</CTableHeaderCell>
                    <CTableHeaderCell>Status</CTableHeaderCell>
                    <CTableHeaderCell>Assigned To</CTableHeaderCell>
                    <CTableHeaderCell>Created</CTableHeaderCell>
                    <CTableHeaderCell>Change Status</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {projects.length > 0 ? (
                    projects.map((p) => (
                      <CTableRow key={p.id}>
                        <CTableDataCell>
                          <div className="fw-medium">{p.client_name || 'N/A'}</div>
                          <div className="text-muted small">{p.client_email || ''}</div>
                        </CTableDataCell>
                        <CTableDataCell>{p.plan_name || 'N/A'}</CTableDataCell>
                        <CTableDataCell className="font-monospace">{p.zip_code}</CTableDataCell>
                        <CTableDataCell><StatusBadge status={p.status} /></CTableDataCell>
                        <CTableDataCell>{p.assigned_staff_name || '—'}</CTableDataCell>
                        <CTableDataCell className="text-muted small">
                          {p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}
                        </CTableDataCell>
                        <CTableDataCell>
                          <CFormSelect
                            size="sm"
                            value={p.status}
                            style={{ maxWidth: '140px' }}
                            onChange={(e) => handleStatusChange(p.id, e.target.value)}
                          >
                            {PROJECT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </option>
                            ))}
                          </CFormSelect>
                        </CTableDataCell>
                      </CTableRow>
                    ))
                  ) : (
                    <CTableRow>
                      <CTableDataCell colSpan={7} className="text-center text-muted py-4">
                        No projects found.
                      </CTableDataCell>
                    </CTableRow>
                  )}
                </CTableBody>
              </CTable>

              {meta && meta.total_pages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <span className="text-muted small">
                    {meta.count} total | Page {meta.current_page} of {meta.total_pages}
                  </span>
                  <div>
                    <CButton size="sm" color="secondary" variant="outline" className="me-2"
                      disabled={!meta.previous} onClick={() => setPage(p => p - 1)}>Prev</CButton>
                    <CButton size="sm" color="secondary" variant="outline"
                      disabled={!meta.next} onClick={() => setPage(p => p + 1)}>Next</CButton>
                  </div>
                </div>
              )}
            </>
          )}
        </CCardBody>
      </CCard>
    </div>
  )
}

export default Projects
