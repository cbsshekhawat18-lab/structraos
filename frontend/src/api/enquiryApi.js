import apiClient from './client'

export const enquiryApi = {
  getEnquiries: (params) =>
    apiClient.get('/enquiries/', { params }),

  getEnquiry: (id) =>
    apiClient.get(`/enquiries/${id}/`),

  createEnquiry: (data) =>
    apiClient.post('/enquiries/', data),

  updateEnquiry: (id, data) =>
    apiClient.patch(`/enquiries/${id}/`, data),

  deleteEnquiry: (id) =>
    apiClient.delete(`/enquiries/${id}/`),

  submitEnquiry: (id) =>
    apiClient.post(`/enquiries/${id}/submit/`),

  reviewEnquiry: (id, data) =>
    apiClient.post(`/enquiries/${id}/review/`, data),

  updateSelection: (id, data) =>
    apiClient.patch(`/enquiries/${id}/update_selection/`, data),

  getEnquiryHistory: (id) =>
    apiClient.get(`/enquiries/${id}/history/`),
}
