/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import apiClient from './client'

export const upgradesApi = {
  list:   (params) => apiClient.get('/upgrades/', { params }),
  get:    (id)     => apiClient.get(`/upgrades/${id}/`),
  create: (data)   => apiClient.post('/upgrades/', data),
  update: (id, data) => apiClient.patch(`/upgrades/${id}/`, data),
  remove: (id)     => apiClient.delete(`/upgrades/${id}/`),
}
