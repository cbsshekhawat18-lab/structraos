/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import apiClient from './client'

export const plansApi = {
  getPlans: (params) =>
    apiClient.get('/plans/', { params }),

  getPlan: (id) =>
    apiClient.get(`/plans/${id}/`),

  createPlan: (data) =>
    apiClient.post('/plans/', data),

  updatePlan: (id, data) =>
    apiClient.patch(`/plans/${id}/`, data),

  deletePlan: (id) =>
    apiClient.delete(`/plans/${id}/`),

  assignZipCodes: (id, zipCodes) =>
    apiClient.post(`/plans/${id}/assign_zip_codes/`, { zip_codes: zipCodes }),

  toggleActive: (id) =>
    apiClient.post(`/plans/${id}/toggle_active/`),
}
