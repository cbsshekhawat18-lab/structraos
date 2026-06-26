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
  CCard, CCardBody, CCol, CRow, CWidgetStatsA,
  CTable, CTableHead, CTableRow, CTableHeaderCell,
  CTableBody, CTableDataCell, CSpinner, CButton,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilList, cilTask } from '@coreui/icons'
import apiClient from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { useNavigate } from 'react-router-dom'

const StaffDashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ enquiries: null, projects: null })
  const [pending, setPending] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enquiriesRes, projectsRes] = await Promise.all([
          apiClient.get('/enquiries/?status=submitted&page_size=5'),
          apiClient.get('/projects/?page_size=1'),
        ])
        setStats({
          enquiries: enquiriesRes.data.count,
          projects: projectsRes.data.count,
        })
        setPending(enquiriesRes.data.results || [])
      } catch {
        console.error('Failed to fetch staff dashboard data')
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div>
      <div className="page-header">
        <h2 className="mb-0 fw-bold" style={{ color: '#1F4E79' }}>Staff Dashboard</h2>
        <p className="text-muted mb-0">Your overview of pending work</p>
      </div>

      <CRow>
        <CCol sm={6}>
          <CWidgetStatsA
            className="mb-4"
            color="warning"
            value={<span className="fs-2 fw-bold">{stats.enquiries ?? <CSpinner size="sm" />}</span>}
            title="Pending Enquiries"
            action={<CIcon icon={cilList} className="my-4 text-white" height={52} />}
          />
        </CCol>
        <CCol sm={6}>
          <CWidgetStatsA
            className="mb-4"
            color="primary"
            value={<span className="fs-2 fw-bold">{stats.projects ?? <CSpinner size="sm" />}</span>}
            title="Total Projects"
            action={<CIcon icon={cilTask} className="my-4 text-white" height={52} />}
          />
        </CCol>
      </CRow>

      <CCard className="shadow-sm">
        <CCardBody>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0" style={{ color: '#1F4E79' }}>
              Pending Review
            </h5>
            <CButton
              size="sm"
              color="primary"
              variant="outline"
              onClick={() => navigate('/staff/enquiries')}
            >
              View All
            </CButton>
          </div>
          {isLoading ? (
            <div className="d-flex justify-content-center py-4">
              <CSpinner color="primary" />
            </div>
          ) : pending.length > 0 ? (
            <CTable hover responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Client</CTableHeaderCell>
                  <CTableHeaderCell>Plan</CTableHeaderCell>
                  <CTableHeaderCell>ZIP</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Submitted</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {pending.map((e) => (
                  <CTableRow key={e.id} style={{ cursor: 'pointer' }}>
                    <CTableDataCell>{e.project_info?.client_name || 'N/A'}</CTableDataCell>
                    <CTableDataCell>{e.project_info?.plan_name || 'N/A'}</CTableDataCell>
                    <CTableDataCell>{e.project_info?.zip_code || 'N/A'}</CTableDataCell>
                    <CTableDataCell><StatusBadge status={e.status} /></CTableDataCell>
                    <CTableDataCell className="text-muted small">
                      {e.submitted_at ? new Date(e.submitted_at).toLocaleDateString() : '—'}
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          ) : (
            <div className="text-center text-muted py-4">
              No pending enquiries. Great job!
            </div>
          )}
        </CCardBody>
      </CCard>
    </div>
  )
}

export default StaffDashboard
