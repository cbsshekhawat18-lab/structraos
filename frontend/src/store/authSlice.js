/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authApi } from '../api/authApi'

const TOKEN_KEY = 'sbg_access_token'
const REFRESH_KEY = 'sbg_refresh_token'
const USER_KEY = 'sbg_user'

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await authApi.login(email, password)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { detail: 'Login failed. Please try again.' }
      )
    }
  }
)

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { refreshToken } = getState().auth
      if (refreshToken) {
        await authApi.logout(refreshToken)
      }
    } catch (error) {
      // Still clear local state even if server logout fails
    } finally {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_KEY)
      localStorage.removeItem(USER_KEY)
    }
  }
)

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { refreshToken: storedRefresh } = getState().auth
      const refresh = storedRefresh || localStorage.getItem(REFRESH_KEY)
      if (!refresh) throw new Error('No refresh token')
      const response = await authApi.refreshToken(refresh)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || { detail: 'Session expired.' })
    }
  }
)

export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { dispatch }) => {
    const token = localStorage.getItem(TOKEN_KEY)
    const refresh = localStorage.getItem(REFRESH_KEY)
    const userStr = localStorage.getItem(USER_KEY)

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        return { token, refresh, user }
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(REFRESH_KEY)
        localStorage.removeItem(USER_KEY)
        return null
      }
    }
    return null
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    refreshToken: null,
    role: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    isInitialized: false,
  },
  reducers: {
    setRole: (state, action) => {
      state.role = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    loginSuccess: (state, action) => {
      const { user, access, refresh } = action.payload
      state.user = user
      state.token = access
      state.refreshToken = refresh
      state.role = user.role
      state.isAuthenticated = true
      state.error = null
      localStorage.setItem(TOKEN_KEY, access)
      localStorage.setItem(REFRESH_KEY, refresh)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        const { user, access, refresh } = action.payload
        state.user = user
        state.token = access
        state.refreshToken = refresh
        state.role = user.role
        state.isAuthenticated = true
        state.isLoading = false
        state.error = null
        localStorage.setItem(TOKEN_KEY, access)
        localStorage.setItem(REFRESH_KEY, refresh)
        localStorage.setItem(USER_KEY, JSON.stringify(user))
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        state.isAuthenticated = false
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.refreshToken = null
        state.role = null
        state.isAuthenticated = false
        state.error = null
      })
      // Refresh Token
      .addCase(refreshToken.fulfilled, (state, action) => {
        const { access, refresh } = action.payload
        state.token = access
        if (refresh) state.refreshToken = refresh
        localStorage.setItem(TOKEN_KEY, access)
        if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
      })
      .addCase(refreshToken.rejected, (state) => {
        state.user = null
        state.token = null
        state.refreshToken = null
        state.role = null
        state.isAuthenticated = false
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(REFRESH_KEY)
        localStorage.removeItem(USER_KEY)
      })
      // Initialize
      .addCase(initializeAuth.fulfilled, (state, action) => {
        if (action.payload) {
          const { token, refresh, user } = action.payload
          state.token = token
          state.refreshToken = refresh
          state.user = user
          state.role = user.role
          state.isAuthenticated = true
        }
        state.isInitialized = true
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.isInitialized = true
      })
  },
})

export const { setRole, clearError, loginSuccess } = authSlice.actions

// Selectors
export const selectAuth = (state) => state.auth
export const selectUser = (state) => state.auth.user
export const selectToken = (state) => state.auth.token
export const selectRole = (state) => state.auth.role
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectIsAdmin = (state) => state.auth.role === 'admin'
export const selectIsStaff = (state) => ['admin', 'staff'].includes(state.auth.role)

export default authSlice.reducer
