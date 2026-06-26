/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { enquiryApi } from '../api/enquiryApi'

export const fetchEnquiries = createAsyncThunk(
  'enquiry/fetchEnquiries',
  async (params, { rejectWithValue }) => {
    try {
      const response = await enquiryApi.getEnquiries(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchEnquiryById = createAsyncThunk(
  'enquiry/fetchEnquiryById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await enquiryApi.getEnquiry(id)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const submitEnquiry = createAsyncThunk(
  'enquiry/submit',
  async (data, { rejectWithValue }) => {
    try {
      const response = await enquiryApi.createEnquiry(data)
      const enquiry = response.data
      // Submit after create
      await enquiryApi.submitEnquiry(enquiry.id)
      return enquiry
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const updateEnquiryStatus = createAsyncThunk(
  'enquiry/updateStatus',
  async ({ id, action, notes, staff_notes }, { rejectWithValue }) => {
    try {
      const response = await enquiryApi.reviewEnquiry(id, { action, notes, staff_notes })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchEnquiryHistory = createAsyncThunk(
  'enquiry/fetchHistory',
  async (id, { rejectWithValue }) => {
    try {
      const response = await enquiryApi.getEnquiryHistory(id)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

const enquirySlice = createSlice({
  name: 'enquiry',
  initialState: {
    enquiries: [],
    current: null,
    history: [],
    meta: null,
    status: null,
    isLoading: false,
    isSaving: false,
    error: null,
  },
  reducers: {
    setCurrentEnquiry: (state, action) => {
      state.current = action.payload
    },
    reset: (state) => {
      state.current = null
      state.history = []
      state.error = null
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEnquiries.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchEnquiries.fulfilled, (state, action) => {
        state.isLoading = false
        state.enquiries = action.payload.results || action.payload
        state.meta = {
          count: action.payload.count,
          next: action.payload.next,
          previous: action.payload.previous,
          total_pages: action.payload.total_pages,
          current_page: action.payload.current_page,
        }
      })
      .addCase(fetchEnquiries.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(fetchEnquiryById.fulfilled, (state, action) => {
        state.current = action.payload
      })
      .addCase(submitEnquiry.pending, (state) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(submitEnquiry.fulfilled, (state, action) => {
        state.isSaving = false
        state.current = action.payload
        state.enquiries = [action.payload, ...state.enquiries]
      })
      .addCase(submitEnquiry.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload
      })
      .addCase(updateEnquiryStatus.pending, (state) => {
        state.isSaving = true
      })
      .addCase(updateEnquiryStatus.fulfilled, (state, action) => {
        state.isSaving = false
        state.current = action.payload
        const idx = state.enquiries.findIndex((e) => e.id === action.payload.id)
        if (idx >= 0) state.enquiries[idx] = action.payload
      })
      .addCase(updateEnquiryStatus.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload
      })
      .addCase(fetchEnquiryHistory.fulfilled, (state, action) => {
        state.history = action.payload
      })
  },
})

export const { setCurrentEnquiry, reset, clearError } = enquirySlice.actions

export const selectEnquiries = (state) => state.enquiry.enquiries
export const selectCurrentEnquiry = (state) => state.enquiry.current
export const selectEnquiryHistory = (state) => state.enquiry.history
export const selectEnquiryMeta = (state) => state.enquiry.meta
export const selectEnquiryLoading = (state) => state.enquiry.isLoading

export default enquirySlice.reducer
