import React from 'react'
import { CBadge } from '@coreui/react'

const STATUS_COLORS = {
  // Enquiry statuses
  draft: 'secondary',
  submitted: 'info',
  under_review: 'warning',
  updated: 'primary',
  approved: 'success',
  rejected: 'danger',
  // Project statuses
  pending: 'warning',
  active: 'success',
  on_hold: 'secondary',
  completed: 'primary',
  cancelled: 'danger',
  // User statuses
  admin: 'danger',
  staff: 'warning',
  client: 'primary',
}

const STATUS_LABELS = {
  under_review: 'Under Review',
  on_hold: 'On Hold',
}

const StatusBadge = ({ status, className = '' }) => {
  const color = STATUS_COLORS[status] || 'secondary'
  const label = STATUS_LABELS[status] || status?.replace(/_/g, ' ')

  return (
    <CBadge
      color={color}
      className={`status-badge ${className}`}
      style={{ textTransform: 'capitalize' }}
    >
      {label}
    </CBadge>
  )
}

export default StatusBadge
