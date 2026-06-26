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
