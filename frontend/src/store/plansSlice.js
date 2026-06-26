/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { plansApi } from '../api/plansApi'

export const fetchPlans = createAsyncThunk(
  'plans/fetchPlans',
  async (params, { rejectWithValue }) => {
    try {
      const response = await plansApi.getPlans(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || { detail: 'Failed to fetch plans.' })
    }
  }
)

export const fetchPlanById = createAsyncThunk(
  'plans/fetchPlanById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await plansApi.getPlan(id)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const createPlan = createAsyncThunk(
  'plans/createPlan',
  async (data, { rejectWithValue }) => {
    try {
      const response = await plansApi.createPlan(data)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const updatePlan = createAsyncThunk(
  'plans/updatePlan',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await plansApi.updatePlan(id, data)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const deletePlan = createAsyncThunk(
  'plans/deletePlan',
  async (id, { rejectWithValue }) => {
    try {
      await plansApi.deletePlan(id)
      return id
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

const plansSlice = createSlice({
  name: 'plans',
  initialState: {
    plans: [],
    selectedPlan: null,
    filters: {
      search: '',
      is_active: '',
      region: '',
      zip_code: '',
    },
    meta: null,
    isLoading: false,
    isSaving: false,
    error: null,
  },
  reducers: {
    selectPlan: (state, action) => {
      state.selectedPlan = action.payload
    },
    filterByZip: (state, action) => {
      state.filters.zip_code = action.payload
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearSelectedPlan: (state) => {
      state.selectedPlan = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlans.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.isLoading = false
        state.plans = action.payload.results || action.payload
        state.meta = {
          count: action.payload.count,
          next: action.payload.next,
          previous: action.payload.previous,
          total_pages: action.payload.total_pages,
          current_page: action.payload.current_page,
        }
      })
      .addCase(fetchPlans.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(fetchPlanById.fulfilled, (state, action) => {
        state.selectedPlan = action.payload
      })
      .addCase(createPlan.pending, (state) => {
        state.isSaving = true
      })
      .addCase(createPlan.fulfilled, (state, action) => {
        state.isSaving = false
        state.plans = [action.payload, ...state.plans]
      })
      .addCase(createPlan.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload
      })
      .addCase(updatePlan.pending, (state) => {
        state.isSaving = true
      })
      .addCase(updatePlan.fulfilled, (state, action) => {
        state.isSaving = false
        const idx = state.plans.findIndex((p) => p.id === action.payload.id)
        if (idx >= 0) state.plans[idx] = action.payload
        if (state.selectedPlan?.id === action.payload.id) {
          state.selectedPlan = action.payload
        }
      })
      .addCase(updatePlan.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload
      })
      .addCase(deletePlan.fulfilled, (state, action) => {
        state.plans = state.plans.filter((p) => p.id !== action.payload)
      })
  },
})

export const { selectPlan, filterByZip, setFilters, clearSelectedPlan } = plansSlice.actions

export const selectPlans = (state) => state.plans.plans
export const selectSelectedPlan = (state) => state.plans.selectedPlan
export const selectPlansMeta = (state) => state.plans.meta
export const selectPlansLoading = (state) => state.plans.isLoading

export default plansSlice.reducer
