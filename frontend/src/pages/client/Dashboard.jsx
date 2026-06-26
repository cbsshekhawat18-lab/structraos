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
  CCard, CCardBody, CCardHeader, CRow, CCol,
  CSpinner, CButton, CTable, CTableHead, CTableRow,
  CTableHeaderCell, CTableBody, CTableDataCell,
} from '@coreui/react'
import { useSelector } from 'react-redux'
import { selectUser } from '../../store/authSlice'
import apiClient from '../../api/client'
import StatusBadge from '../../components/StatusBadge'

const ClientDashboard = () => {
  const user = useSelector(selectUser)
  const [projects, setProjects] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsRes, enquiriesRes] = await Promise.all([
          apiClient.get(`/projects/?client=${user?.id}&page_size=10`),
          apiClient.get('/enquiries/?page_size=10&ordering=-created_at'),
        ])
        setProjects(projectsRes.data.results || [])
        setEnquiries(enquiriesRes.data.results || [])
      } catch {
        console.error('Failed to fetch client dashboard data')
      } finally {
        setIsLoading(false)
      }
    }
    if (user?.id) fetchData()
  }, [user?.id])

  return (
    <div>
      <div className="page-header">
        <h2 className="mb-0 fw-bold" style={{ color: '#1F4E79' }}>
          Welcome, {user?.first_name || user?.email}
        </h2>
        <p className="text-muted mb-0">Your project overview</p>
      </div>

      <CRow>
        <CCol md={6}>
          <CCard className="mb-4 shadow-sm">
            <CCardHeader style={{ backgroundColor: '#1F4E79', color: '#fff' }}>
              <strong>My Projects</strong>
            </CCardHeader>
            <CCardBody>
              {isLoading ? (
                <div className="d-flex justify-content-center py-4">
                  <CSpinner color="primary" />
                </div>
              ) : projects.length > 0 ? (
                <CTable hover responsive>
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Plan</CTableHeaderCell>
                      <CTableHeaderCell>ZIP</CTableHeaderCell>
                      <CTableHeaderCell>Status</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {projects.map((p) => (
                      <CTableRow key={p.id}>
                        <CTableDataCell>{p.plan_name || 'N/A'}</CTableDataCell>
                        <CTableDataCell>{p.zip_code}</CTableDataCell>
                        <CTableDataCell><StatusBadge status={p.status} /></CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>
              ) : (
                <div className="text-center text-muted py-4">
                  No projects yet. Contact us to get started.
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={6}>
          <CCard className="mb-4 shadow-sm">
            <CCardHeader style={{ backgroundColor: '#1F4E79', color: '#fff' }}>
              <strong>My Enquiries</strong>
            </CCardHeader>
            <CCardBody>
              {isLoading ? (
                <div className="d-flex justify-content-center py-4">
                  <CSpinner color="primary" />
                </div>
              ) : enquiries.length > 0 ? (
                <CTable hover responsive>
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Status</CTableHeaderCell>
                      <CTableHeaderCell>Submitted</CTableHeaderCell>
                      <CTableHeaderCell>Revisions</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {enquiries.map((e) => (
                      <CTableRow key={e.id}>
                        <CTableDataCell><StatusBadge status={e.status} /></CTableDataCell>
                        <CTableDataCell className="small text-muted">
                          {e.submitted_at ? new Date(e.submitted_at).toLocaleDateString() : '—'}
                        </CTableDataCell>
                        <CTableDataCell>{e.revision_count}</CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>
              ) : (
                <div className="text-center text-muted py-4">
                  No enquiries submitted yet.
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CCard className="shadow-sm">
        <CCardBody>
          <h5 className="fw-bold mb-3" style={{ color: '#1F4E79' }}>
            Need Help?
          </h5>
          <p className="text-muted">
            Contact our team at{' '}
            <a href="mailto:info@structraos.com">info@structraos.com</a>{' '}
            or call us for assistance with your project.
          </p>
        </CCardBody>
      </CCard>
    </div>
  )
}

export default ClientDashboard
