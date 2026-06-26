/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import apiClient from './client'

export const pricingApi = {
  // Pricing Versions
  getVersions: (params) =>
    apiClient.get('/pricing/versions/', { params }),

  getVersion: (id) =>
    apiClient.get(`/pricing/versions/${id}/`),

  createVersion: (data) =>
    apiClient.post('/pricing/versions/', data),

  updateVersion: (id, data) =>
    apiClient.patch(`/pricing/versions/${id}/`, data),

  deleteVersion: (id) =>
    apiClient.delete(`/pricing/versions/${id}/`),

  lockVersion: (id) =>
    apiClient.post(`/pricing/versions/${id}/lock/`),

  unlockVersion: (id) =>
    apiClient.post(`/pricing/versions/${id}/unlock/`),

  // ZIP Factors
  getZipFactors: (params) =>
    apiClient.get('/pricing/zip-factors/', { params }),

  getZipFactor: (id) =>
    apiClient.get(`/pricing/zip-factors/${id}/`),

  createZipFactor: (data) =>
    apiClient.post('/pricing/zip-factors/', data),

  updateZipFactor: (id, data) =>
    apiClient.patch(`/pricing/zip-factors/${id}/`, data),

  deleteZipFactor: (id) =>
    apiClient.delete(`/pricing/zip-factors/${id}/`),

  // Price Calculation
  calculate: (data) =>
    apiClient.post('/pricing/calculate/', data),
}
