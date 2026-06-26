/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import apiClient from './client'

export const materialsApi = {
  // Collections (with nested swatches in the response)
  getCollections: (params) => apiClient.get('/materials/collections/', { params }),
  getCollection:  (id)     => apiClient.get(`/materials/collections/${id}/`),
  createCollection: (data) => apiClient.post('/materials/collections/', data),
  updateCollection: (id, data) => apiClient.patch(`/materials/collections/${id}/`, data),
  deleteCollection: (id)   => apiClient.delete(`/materials/collections/${id}/`),

  // Swatches
  getSwatches:   (params)  => apiClient.get('/materials/swatches/', { params }),
  createSwatch:  (data)    => apiClient.post('/materials/swatches/', data),
  updateSwatch:  (id, data)=> apiClient.patch(`/materials/swatches/${id}/`, data),
  deleteSwatch:  (id)      => apiClient.delete(`/materials/swatches/${id}/`),
}
