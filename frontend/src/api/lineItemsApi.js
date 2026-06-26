import apiClient from './client'

export const lineItemsApi = {
  list:   (params) => apiClient.get('/pricing/line-items/', { params }),
  get:    (id)     => apiClient.get(`/pricing/line-items/${id}/`),
  create: (data)   => apiClient.post('/pricing/line-items/', data),
  update: (id, data) => apiClient.patch(`/pricing/line-items/${id}/`, data),
  remove: (id)     => apiClient.delete(`/pricing/line-items/${id}/`),
}
