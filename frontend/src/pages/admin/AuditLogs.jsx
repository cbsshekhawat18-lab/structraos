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
  CTableBody, CTableDataCell, CFormSelect, CFormInput,
  CBadge, CSpinner, CRow, CCol,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilSearch, cilArrowLeft } from '@coreui/icons'
import apiClient from '../../api/client'

const ACTION_COLORS = { INSERT: 'success', UPDATE: 'warning', DELETE: 'danger' }

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [tableFilter, setTableFilter] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState(null)
  const [view, setView] = useState('list')   // 'list' | 'detail'
  const [selectedLog, setSelectedLog] = useState(null)

  const fetchLogs = async () => {
    setIsLoading(true)
    try {
      const res = await apiClient.get('/audit/', {
        params: { search, action: actionFilter, table_name: tableFilter, page, page_size: 20 },
      })
      setLogs(res.data.results || res.data)
      setMeta(res.data)
    } catch {
      console.error('Failed to load audit logs')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchLogs() }, [search, actionFilter, tableFilter, page])

  const handleViewLog = (log) => {
    setSelectedLog(log)
    setView('detail')
  }

  // ── Detail view ────────────────────────────────────────────────────────────
  if (view === 'detail' && selectedLog) {
    return (
      <div>
        <div className="d-flex align-items-center gap-3 mb-4">
          <CButton color="secondary" variant="ghost" onClick={() => setView('list')}>
            <CIcon icon={cilArrowLeft} className="me-1" /> Back
          </CButton>
          <div>
            <h4 className="fw-bold mb-0">Audit Log Detail</h4>
            <p className="text-muted mb-0 small">
              <CBadge color={ACTION_COLORS[selectedLog.action] || 'secondary'} className="me-2">
                {selectedLog.action}
              </CBadge>
              {selectedLog.table_name} — {selectedLog.created_at ? new Date(selectedLog.created_at).toLocaleString() : ''}
            </p>
          </div>
        </div>

        <CRow>
          <CCol lg={4} className="mb-4">
            <CCard>
              <CCardHeader><strong>Event Info</strong></CCardHeader>
              <CCardBody>
                <div className="mb-3">
                  <div className="text-muted small mb-1">Action</div>
                  <CBadge color={ACTION_COLORS[selectedLog.action] || 'secondary'}>{selectedLog.action}</CBadge>
                </div>
                <div className="mb-3">
                  <div className="text-muted small mb-1">Table</div>
                  <div className="fw-semibold font-monospace">{selectedLog.table_name}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small mb-1">Record ID</div>
                  <div className="small font-monospace text-muted">{selectedLog.record_id || '—'}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small mb-1">User</div>
                  <div className="fw-semibold">{selectedLog.user_name || 'System'}</div>
                  <div className="text-muted small">{selectedLog.user_email || ''}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small mb-1">IP Address</div>
                  <div className="font-monospace small">{selectedLog.ip_address || '—'}</div>
                </div>
                <div>
                  <div className="text-muted small mb-1">Timestamp</div>
                  <div className="small">{selectedLog.created_at ? new Date(selectedLog.created_at).toLocaleString() : '—'}</div>
                </div>
              </CCardBody>
            </CCard>
          </CCol>

          <CCol lg={8}>
            {selectedLog.before_json && (
              <CCard className="mb-4">
                <CCardHeader>
                  <strong className="text-danger">Before</strong>
                </CCardHeader>
                <CCardBody className="p-0">
                  <pre className="m-0 p-3 small" style={{ backgroundColor: '#fff5f5', overflowX: 'auto' }}>
                    {JSON.stringify(selectedLog.before_json, null, 2)}
                  </pre>
                </CCardBody>
              </CCard>
            )}
            {selectedLog.after_json && (
              <CCard>
                <CCardHeader>
                  <strong className="text-success">After</strong>
                </CCardHeader>
                <CCardBody className="p-0">
                  <pre className="m-0 p-3 small" style={{ backgroundColor: '#f0fff4', overflowX: 'auto' }}>
                    {JSON.stringify(selectedLog.after_json, null, 2)}
                  </pre>
                </CCardBody>
              </CCard>
            )}
            {!selectedLog.before_json && !selectedLog.after_json && (
              <CCard>
                <CCardBody className="text-center text-muted py-5">No data snapshot available.</CCardBody>
              </CCard>
            )}
          </CCol>
        </CRow>
      </div>
    )
  }

  // ── List view ──────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Audit Logs</h4>
          <p className="text-muted mb-0 small">Track all system activity and changes</p>
        </div>
      </div>

      <CCard>
        <CCardHeader className="d-flex align-items-center gap-3 flex-wrap">
          <strong>All Events</strong>
          <div className="d-flex gap-2 ms-auto flex-wrap">
            <CFormSelect
              style={{ width: 160 }}
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setPage(1) }}
            >
              <option value="">All Actions</option>
              <option value="INSERT">INSERT</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
            </CFormSelect>
            <CFormInput
              style={{ width: 200 }}
              placeholder="Filter by table..."
              value={tableFilter}
              onChange={(e) => { setTableFilter(e.target.value); setPage(1) }}
            />
            <div className="input-group" style={{ width: 260 }}>
              <span className="input-group-text"><CIcon icon={cilSearch} /></span>
              <input
                className="form-control"
                placeholder="Search logs..."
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
                  <CTableHeaderCell>Action</CTableHeaderCell>
                  <CTableHeaderCell>Table</CTableHeaderCell>
                  <CTableHeaderCell>Record ID</CTableHeaderCell>
                  <CTableHeaderCell>User</CTableHeaderCell>
                  <CTableHeaderCell>IP Address</CTableHeaderCell>
                  <CTableHeaderCell>Time</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: 80 }}>Details</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {logs.length > 0 ? logs.map((log) => (
                  <CTableRow key={log.id}>
                    <CTableDataCell>
                      <CBadge color={ACTION_COLORS[log.action] || 'secondary'}>{log.action}</CBadge>
                    </CTableDataCell>
                    <CTableDataCell className="font-monospace small">{log.table_name}</CTableDataCell>
                    <CTableDataCell className="font-monospace small text-muted">
                      {log.record_id ? log.record_id.slice(0, 8) + '…' : '—'}
                    </CTableDataCell>
                    <CTableDataCell>
                      <div className="small fw-semibold">{log.user_name || 'System'}</div>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>{log.user_email || ''}</div>
                    </CTableDataCell>
                    <CTableDataCell className="text-muted small font-monospace">{log.ip_address || '—'}</CTableDataCell>
                    <CTableDataCell className="text-muted small">
                      {log.created_at ? new Date(log.created_at).toLocaleString() : '—'}
                    </CTableDataCell>
                    <CTableDataCell>
                      {(log.before_json || log.after_json) && (
                        <CButton size="sm" color="info" variant="ghost" onClick={() => handleViewLog(log)}>
                          View
                        </CButton>
                      )}
                    </CTableDataCell>
                  </CTableRow>
                )) : (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center text-muted py-5">
                      No audit logs found.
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
