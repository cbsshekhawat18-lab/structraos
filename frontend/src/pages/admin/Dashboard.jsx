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
  CCard, CCardBody, CCardHeader,
  CCol, CRow, CTable, CTableHead, CTableRow, CTableHeaderCell,
  CTableBody, CTableDataCell, CSpinner, CButton,
} from '@coreui/react'
import { Line, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Filler, Tooltip,
} from 'chart.js'
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip)
import CIcon from '@coreui/icons-react'
import {
  cilTask, cilBuilding, cilPeople, cilList,
  cilChartPie, cilNotes, cilCloudDownload, cilStar, cilCheck,
} from '@coreui/icons'
import apiClient from '../../api/client'
import StatusBadge from '../../components/StatusBadge'

// ── Chart helpers ─────────────────────────────────────────────────────────────
const trendUp   = (n) => Array.from({ length: 7 }, (_, i) => Math.round(Math.max(n,5) * (0.4 + 0.6*(i/6)) * (0.85 + Math.random()*0.3)))
const flatWave  = (n) => Array.from({ length: 7 }, (_, i) => Math.round(Math.max(n,5) * (0.7 + 0.3*Math.sin((i/6)*Math.PI))))
const randBars  = (n) => Array.from({ length: 7 }, () => Math.round(Math.max(n,5) * (0.3 + Math.random()*0.7)))

const lineData  = (pts, color) => ({ datasets: [{ data: pts, borderColor: color, backgroundColor: color+'28', borderWidth: 2, pointRadius: 0, fill: true, tension: 0.4 }], labels: pts.map(()=>'') })
const barData   = (pts, color) => ({ datasets: [{ data: pts, backgroundColor: color+'55', borderWidth: 0, borderRadius: 3 }], labels: pts.map(()=>'') })
const chartOpts = { plugins: { legend: { display:false }, tooltip: { enabled:false } }, maintainAspectRatio: false, scales: { x:{display:false}, y:{display:false} } }

// ── KPI Card ──────────────────────────────────────────────────────────────────
const KpiCard = ({ value, label, sublabel, icon, bg, accent, chartType, chartPts }) => (
  <CCard style={{ background: bg, border: 'none', borderRadius: 12, overflow: 'hidden', position: 'relative' }}>
    {/* top accent line */}
    <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background: accent }} />
    <CCardBody style={{ padding: '20px 22px 0' }}>
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', lineHeight: 1, letterSpacing: -1 }}>
            {value}
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>{label}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{sublabel}</div>
        </div>
        <div style={{
          width: 42, height: 42, borderRadius: 10,
          background: 'rgba(255,255,255,0.12)',
          display:'flex', alignItems:'center', justifyContent:'center',
          flexShrink: 0,
        }}>
          <CIcon icon={icon} style={{ width:20, height:20, color:'rgba(255,255,255,0.8)' }} />
        </div>
      </div>
    </CCardBody>
    {/* sparkline */}
    <div style={{ height: 64, position:'relative', marginTop: 8 }}>
      {chartType === 'bar'
        ? <Bar data={barData(chartPts, accent)} options={chartOpts} />
        : <Line data={lineData(chartPts, accent)} options={chartOpts} />}
    </div>
  </CCard>
)

// ── Widget Row ────────────────────────────────────────────────────────────────
const WidgetRow = ({ stats, loading }) => {
  const cards = [
    {
      label: 'Projects',      sublabel: 'Total builds',
      value: loading ? '…' : (stats.projects ?? 0),
      icon: cilBuilding,      bg: '#28303D', accent: '#9EB5A8',
      chartType: 'line',      chartPts: trendUp(stats.projects || 8),
    },
    {
      label: 'House Plans',   sublabel: 'Available',
      value: loading ? '…' : (stats.plans ?? 0),
      icon: cilChartPie,      bg: '#39414D', accent: '#b5cfc7',
      chartType: 'line',      chartPts: flatWave(stats.plans || 6),
    },
    {
      label: 'Users & Staff', sublabel: 'Registered',
      value: loading ? '…' : (stats.users ?? 0),
      icon: cilPeople,        bg: '#6E7A73', accent: '#d4e6df',
      chartType: 'line',      chartPts: trendUp(stats.users || 5),
    },
    {
      label: 'Enquiries',     sublabel: 'Total received',
      value: loading ? '…' : (stats.enquiries ?? 0),
      icon: cilList,          bg: '#4a5a52', accent: '#9EB5A8',
      chartType: 'bar',       chartPts: randBars(stats.enquiries || 10),
    },
  ]

  return (
    <CRow className="g-3 mb-4">
      {cards.map((c) => (
        <CCol key={c.label} sm={6} xl={3}>
          <KpiCard {...c} />
        </CCol>
      ))}
    </CRow>
  )
}

// ── Enquiry breakdown ─────────────────────────────────────────────────────────
const EnquiryBreakdown = ({ enquiries }) => {
  const total = enquiries.length || 1
  const rows = [
    { label: 'Submitted',    status: 'submitted',    color: 'var(--sbg-sage)',      bg: 'var(--sbg-sage-xlight)', icon: cilNotes },
    { label: 'Under Review', status: 'under_review', color: '#e9a83a',              bg: '#fef9ee',                icon: cilTask },
    { label: 'Approved',     status: 'approved',     color: '#5aab74',              bg: '#f0faf3',                icon: cilCheck },
    { label: 'Revision',     status: 'updated',      color: 'var(--sbg-charcoal)',  bg: 'var(--sbg-sage-xlight)', icon: cilStar },
  ].map((r) => ({ ...r, count: enquiries.filter((e) => e.status === r.status).length }))

  return (
    <CCard>
      <CCardHeader className="d-flex justify-content-between align-items-center">
        <strong>Enquiry Breakdown</strong>
        <CButton color="primary" size="sm" variant="ghost" href="/admin/enquiries"
          style={{ fontSize: 12, color: 'var(--sbg-sage-dark)', padding: '2px 10px' }}>
          View all →
        </CButton>
      </CCardHeader>
      <CCardBody>
        {rows.map((row) => (
          <div key={row.label} className="mb-4">
            <div className="d-flex justify-content-between mb-2 align-items-center">
              <div className="d-flex align-items-center gap-2">
                <div style={{ width: 28, height: 28, borderRadius: 7, background: row.bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <CIcon icon={row.icon} style={{ width: 14, height: 14, color: row.color }} />
                </div>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--sbg-charcoal)' }}>{row.label}</span>
              </div>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: row.color }}>{row.count}</span>
            </div>
            <div style={{ height: 6, borderRadius: 99, background: 'var(--sbg-sage-xlight)', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 99,
                width: `${Math.max(Math.round((row.count / total) * 100), row.count > 0 ? 5 : 0)}%`,
                background: row.color,
                transition: 'width 0.6s ease',
              }} />
            </div>
          </div>
        ))}
      </CCardBody>
    </CCard>
  )
}

// ── Quick actions ─────────────────────────────────────────────────────────────
const QuickActions = () => {
  const actions = [
    { label: 'Add House Plan',   href: '/admin/plans',    icon: cilBuilding,     color: 'var(--sbg-charcoal)' },
    { label: 'Manage Pricing',   href: '/admin/pricing',  icon: cilChartPie,     color: 'var(--sbg-sage-dark)' },
    { label: 'Invite User',      href: '/admin/users',    icon: cilPeople,       color: 'var(--sbg-sage-dark)' },
    { label: 'Export Reports',   href: '/admin/exports',  icon: cilCloudDownload, color: 'var(--sbg-sage-dark)' },
  ]
  return (
    <CCard className="mt-3">
      <CCardHeader><strong>Quick Actions</strong></CCardHeader>
      <CCardBody className="p-2">
        {actions.map((a) => (
          <a
            key={a.label}
            href={a.href}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 12px', borderRadius: 8, marginBottom: 4,
              textDecoration: 'none', color: 'var(--sbg-charcoal)',
              transition: 'background 0.15s',
              fontSize: 13, fontWeight: 500,
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--sbg-sage-xlight)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'var(--sbg-sage-xlight)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <CIcon icon={a.icon} style={{ width: 15, height: 15, color: a.color }} />
            </div>
            {a.label}
            <span style={{ marginLeft: 'auto', color: 'var(--sbg-sage-light)', fontSize: 16 }}>›</span>
          </a>
        ))}
      </CCardBody>
    </CCard>
  )
}

// ── Recent enquiries ──────────────────────────────────────────────────────────
const RecentEnquiries = ({ enquiries, loading }) => (
  <CCard>
    <CCardHeader className="d-flex justify-content-between align-items-center">
      <strong>Recent Enquiries</strong>
      <CButton color="primary" size="sm" variant="ghost" href="/admin/enquiries"
        style={{ fontSize: 12, color: 'var(--sbg-sage-dark)', padding: '2px 10px' }}>
        View all →
      </CButton>
    </CCardHeader>
    <CCardBody className="p-0">
      {loading ? (
        <div className="d-flex justify-content-center py-5"><CSpinner style={{ color: 'var(--sbg-sage)' }} /></div>
      ) : enquiries.length === 0 ? (
        <div className="text-center py-5">
          <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.2 }}>📋</div>
          <p style={{ color: 'var(--sbg-muted)', fontSize: 13, margin: 0 }}>No enquiries yet</p>
        </div>
      ) : (
        <CTable align="middle" hover responsive className="mb-0">
          <CTableHead>
            <CTableRow>
              <CTableHeaderCell>Client</CTableHeaderCell>
              <CTableHeaderCell>Plan</CTableHeaderCell>
              <CTableHeaderCell>ZIP</CTableHeaderCell>
              <CTableHeaderCell>Status</CTableHeaderCell>
              <CTableHeaderCell>Date</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            {enquiries.map((e) => (
              <CTableRow key={e.id}>
                <CTableDataCell>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{e.project_info?.client_name || '—'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--sbg-muted)' }}>{e.project_info?.client_email || ''}</div>
                </CTableDataCell>
                <CTableDataCell style={{ fontSize: '0.875rem', color: 'var(--sbg-charcoal-mid)' }}>
                  {e.project_info?.plan_name || '—'}
                </CTableDataCell>
                <CTableDataCell>
                  <span style={{
                    fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
                    padding: '3px 8px', borderRadius: 6,
                    background: 'var(--sbg-sage-xlight)', color: 'var(--sbg-sage-dark)',
                  }}>
                    {e.project_info?.zip_code || '—'}
                  </span>
                </CTableDataCell>
                <CTableDataCell><StatusBadge status={e.status} /></CTableDataCell>
                <CTableDataCell style={{ fontSize: '0.8rem', color: 'var(--sbg-muted)', whiteSpace: 'nowrap' }}>
                  {e.submitted_at ? new Date(e.submitted_at).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—'}
                </CTableDataCell>
              </CTableRow>
            ))}
          </CTableBody>
        </CTable>
      )}
    </CCardBody>
  </CCard>
)

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [stats, setStats]                   = useState({ projects: null, plans: null, users: null, enquiries: null })
  const [recentEnquiries, setRecentEnquiries] = useState([])
  const [loading, setLoading]               = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [pjRes, plRes, uRes, eqRes] = await Promise.all([
          apiClient.get('/api/v1/projects/?page_size=1'),
          apiClient.get('/api/v1/plans/?page_size=1'),
          apiClient.get('/api/v1/users/?page_size=1'),
          apiClient.get('/api/v1/enquiries/?page_size=20&ordering=-submitted_at'),
        ])
        setStats({ projects: pjRes.data.count, plans: plRes.data.count, users: uRes.data.count, enquiries: eqRes.data.count })
        setRecentEnquiries(eqRes.data.results || [])
      } catch {
        setStats({ projects: 0, plans: 0, users: 0, enquiries: 0 })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <>
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <div style={{ width:3, height:24, borderRadius:99, background:'var(--sbg-sage)' }} />
            <h4 style={{ margin:0, fontWeight:800, fontSize:'1.3rem', color:'var(--sbg-charcoal)', letterSpacing:-0.3 }}>
              Dashboard
            </h4>
          </div>
          <p style={{ margin:0, fontSize:'0.8125rem', color:'var(--sbg-muted)', paddingLeft:13 }}>
            Welcome back — here's what's happening on the platform.
          </p>
        </div>
        <div style={{
          background:'var(--sbg-charcoal)', color:'#fff',
          padding:'6px 14px', borderRadius:8, fontSize:12, fontWeight:600, letterSpacing:0.2,
        }}>
          {new Date().toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' })}
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────── */}
      <WidgetRow stats={stats} loading={loading} />

      {/* ── Main content ────────────────────────────────────────── */}
      <CRow className="g-3">
        <CCol lg={8}>
          <RecentEnquiries enquiries={recentEnquiries} loading={loading} />
        </CCol>
        <CCol lg={4}>
          <EnquiryBreakdown enquiries={recentEnquiries} />
          <QuickActions />
        </CCol>
      </CRow>
    </>
  )
}
