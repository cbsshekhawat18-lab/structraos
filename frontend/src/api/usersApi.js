/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import apiClient from './client'

export const usersApi = {
  getUsers: (params) =>
    apiClient.get('/users/', { params }),

  getUser: (id) =>
    apiClient.get(`/users/${id}/`),

  createUser: (data) =>
    apiClient.post('/users/', data),

  updateUser: (id, data) =>
    apiClient.patch(`/users/${id}/`, data),

  deleteUser: (id) =>
    apiClient.delete(`/users/${id}/`),

  activateUser: (id) =>
    apiClient.post(`/users/${id}/activate/`),

  deactivateUser: (id) =>
    apiClient.post(`/users/${id}/deactivate/`),

  changeRole: (id, role) =>
    apiClient.post(`/users/${id}/change_role/`, { role }),
}
