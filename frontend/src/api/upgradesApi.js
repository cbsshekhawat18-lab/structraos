import apiClient from './client'

export const upgradesApi = {
  list:   (params) => apiClient.get('/upgrades/', { params }),
  get:    (id)     => apiClient.get(`/upgrades/${id}/`),
  create: (data)   => apiClient.post('/upgrades/', data),
  update: (id, data) => apiClient.patch(`/upgrades/${id}/`, data),
  remove: (id)     => apiClient.delete(`/upgrades/${id}/`),
}
