/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import apiClient from './client'

export const projectsApi = {
  getProjects: (params) =>
    apiClient.get('/projects/', { params }),

  getProject: (id) =>
    apiClient.get(`/projects/${id}/`),

  createProject: (data) =>
    apiClient.post('/projects/', data),

  updateProject: (id, data) =>
    apiClient.patch(`/projects/${id}/`, data),

  deleteProject: (id) =>
    apiClient.delete(`/projects/${id}/`),

  assignStaff: (id, staffId) =>
    apiClient.post(`/projects/${id}/assign_staff/`, { staff_id: staffId }),

  updateStatus: (id, newStatus) =>
    apiClient.post(`/projects/${id}/update_status/`, { status: newStatus }),
}
