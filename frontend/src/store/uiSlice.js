/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loading: false,
    modal: {
      open: false,
      type: null,
      data: null,
      title: '',
    },
    snackbar: {
      show: false,
      message: '',
      color: 'success', // success | danger | warning | info
      duration: 4000,
    },
    sidebarVisible: true,
    sidebarUnfoldable: false,
    breadcrumb: [],
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    openModal: (state, action) => {
      state.modal = {
        open: true,
        type: action.payload.type || null,
        data: action.payload.data || null,
        title: action.payload.title || '',
      }
    },
    closeModal: (state) => {
      state.modal = {
        open: false,
        type: null,
        data: null,
        title: '',
      }
    },
    showSnack: (state, action) => {
      state.snackbar = {
        show: true,
        message: action.payload.message || '',
        color: action.payload.color || 'success',
        duration: action.payload.duration || 4000,
      }
    },
    hideSnack: (state) => {
      state.snackbar.show = false
    },
    toggleSidebar: (state) => {
      state.sidebarVisible = !state.sidebarVisible
    },
    setSidebarVisible: (state, action) => {
      state.sidebarVisible = action.payload
    },
    toggleSidebarUnfoldable: (state) => {
      state.sidebarUnfoldable = !state.sidebarUnfoldable
    },
    setBreadcrumb: (state, action) => {
      state.breadcrumb = action.payload
    },
  },
})

export const {
  setLoading, openModal, closeModal,
  showSnack, hideSnack, toggleSidebar, setSidebarVisible,
  toggleSidebarUnfoldable, setBreadcrumb,
} = uiSlice.actions

export const selectLoading = (state) => state.ui.loading
export const selectModal = (state) => state.ui.modal
export const selectSnackbar = (state) => state.ui.snackbar
export const selectSidebarVisible = (state) => state.ui.sidebarVisible
export const selectSidebarUnfoldable = (state) => state.ui.sidebarUnfoldable

export default uiSlice.reducer
