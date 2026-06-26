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
