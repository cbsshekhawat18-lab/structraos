/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import React, { useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CRow,
  CCol,
  CAlert,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCloudDownload } from '@coreui/icons'
import apiClient from '../../api/client'
import { useDispatch } from 'react-redux'
import { showSnack } from '../../store/uiSlice'

const ExportCard = ({ title, description, onExport, isLoading }) => (
  <CCard className="mb-3 shadow-sm">
    <CCardBody>
      <h6 className="fw-bold mb-1">{title}</h6>
      <p className="text-muted small mb-3">{description}</p>
      <CButton
        color="primary"
        variant="outline"
        size="sm"
        onClick={onExport}
        disabled={isLoading}
      >
        {isLoading ? (
          <CSpinner size="sm" className="me-2" />
        ) : (
          <CIcon icon={cilCloudDownload} className="me-2" />
        )}
        Export
      </CButton>
    </CCardBody>
  </CCard>
)

const Exports = () => {
  const dispatch = useDispatch()
  const [loading, setLoading] = useState({})

  const handleExport = async (type) => {
    setLoading((prev) => ({ ...prev, [type]: true }))
    try {
      let response
      if (type === 'enquiries_excel') {
        response = await apiClient.get('/exports/enquiry_excel_direct/', {
          responseType: 'blob',
        })
        downloadBlob(response.data, 'enquiries.xlsx')
      } else if (type === 'projects_excel') {
        response = await apiClient.post('/exports/projects_excel/')
        dispatch(showSnack({ message: 'Excel export queued. Will be ready shortly.', color: 'info' }))
      } else if (type === 'pricing_excel') {
        response = await apiClient.post('/exports/enquiry_excel/')
        dispatch(showSnack({ message: 'Pricing export queued.', color: 'info' }))
      }
    } catch (err) {
      dispatch(showSnack({ message: 'Export failed. Please try again.', color: 'danger' }))
    } finally {
      setLoading((prev) => ({ ...prev, [type]: false }))
    }
  }

  const downloadBlob = (data, filename) => {
    const url = window.URL.createObjectURL(new Blob([data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="mb-0 fw-bold" style={{ color: '#1F4E79' }}>Exports</h2>
        <p className="text-muted mb-0">Download reports and data exports</p>
      </div>

      <CRow>
        <CCol md={6}>
          <CCard className="shadow-sm mb-4">
            <CCardHeader style={{ backgroundColor: '#1F4E79', color: '#fff' }}>
              <strong>Excel Exports</strong>
            </CCardHeader>
            <CCardBody>
              <ExportCard
                title="Enquiries Report"
                description="Export all enquiries with client details, status, and revision history."
                onExport={() => handleExport('enquiries_excel')}
                isLoading={loading['enquiries_excel']}
              />
              <ExportCard
                title="Projects Report"
                description="Export all projects with client and plan information."
                onExport={() => handleExport('projects_excel')}
                isLoading={loading['projects_excel']}
              />
              <ExportCard
                title="Pricing Grid"
                description="Export ZIP factors and pricing versions."
                onExport={() => handleExport('pricing_excel')}
                isLoading={loading['pricing_excel']}
              />
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={6}>
          <CCard className="shadow-sm mb-4">
            <CCardHeader style={{ backgroundColor: '#1F4E79', color: '#fff' }}>
              <strong>PDF Exports</strong>
            </CCardHeader>
            <CCardBody>
              <CAlert color="info" className="small">
                PDF exports are generated per-enquiry/snapshot. Go to the Enquiries section
                and click on an approved enquiry to download the PDF summary.
              </CAlert>

              <div className="text-muted small mt-3">
                <strong>Available PDF reports:</strong>
                <ul className="mt-2">
                  <li>Quote Summary PDF (per approved snapshot)</li>
                  <li>Enquiry Detail PDF (per enquiry)</li>
                </ul>
              </div>
            </CCardBody>
          </CCard>

          <CCard className="shadow-sm">
            <CCardHeader style={{ backgroundColor: '#1F4E79', color: '#fff' }}>
              <strong>Export Guide</strong>
            </CCardHeader>
            <CCardBody className="small text-muted">
              <p>Excel exports are downloaded directly to your browser.</p>
              <p>Large exports (projects, enquiries with many records) may take a few moments to process.</p>
              <p>PDF reports are generated on-demand and include full pricing breakdowns with selected upgrades.</p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  )
}

export default Exports
