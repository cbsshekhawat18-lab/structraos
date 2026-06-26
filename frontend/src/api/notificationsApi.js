/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import apiClient from './client'

export const notificationsApi = {
  list:        (params) => apiClient.get('/notifications/', { params }),
  create:      (data)   => apiClient.post('/notifications/', data),
  remove:      (id)     => apiClient.delete(`/notifications/${id}/`),
  markRead:    (id)     => apiClient.post(`/notifications/${id}/mark_read/`),
  markUnread:  (id)     => apiClient.post(`/notifications/${id}/mark_unread/`),
  markAllRead: ()       => apiClient.post('/notifications/mark_all_read/'),
}
