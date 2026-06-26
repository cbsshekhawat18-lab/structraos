import apiClient from './client'

export const authApi = {
  login: (email, password) =>
    apiClient.post('/auth/login/', { email, password }),

  logout: (refresh) =>
    apiClient.post('/auth/logout/', { refresh }),

  refreshToken: (refresh) =>
    apiClient.post('/auth/token/refresh/', { refresh }),

  getMe: () =>
    apiClient.get('/auth/me/'),

  updateMe: (data) =>
    apiClient.patch('/auth/me/', data),

  changePassword: (data) =>
    apiClient.post('/auth/change-password/', data),

  sendInvite: (data) =>
    apiClient.post('/auth/invite/', data),

  acceptInvite: (data) =>
    apiClient.post('/auth/invite/accept/', data),

  listInvites: (params) =>
    apiClient.get('/auth/invites/', { params }),
}
